import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";
import type { UserRole } from "../generated/prisma/client.js";

export interface AuthenticatedUser {
    id: string;
    username: string;
    role: UserRole;
    fullName: string | null;
    email: string | null;
    isActive: boolean;
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthenticatedUser;
        }
    }
}

interface JwtPayload {
    sub?: string;
    role?: UserRole;
}

export async function authenticate(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication required. Please sign in."
            });
        }

        const token = authHeader.slice(7).trim();
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is missing."
            });
        }

        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            console.error("JWT_SECRET is not configured.");
            return res.status(500).json({
                success: false,
                message: "Server authentication is misconfigured."
            });
        }

        let payload: JwtPayload;
        try {
            payload = jwt.verify(token, jwtSecret) as JwtPayload;
        } catch {
            return res.status(401).json({
                success: false,
                message: "Your session has expired or is invalid. Please sign in again."
            });
        }

        if (!payload.sub) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token."
            });
        }

        const user = await prisma.user.findUnique({
            where: { id: payload.sub },
            select: {
                id: true,
                username: true,
                role: true,
                fullName: true,
                email: true,
                isActive: true,
                studentProfile: {
                    select: {
                        fullName: true,
                        email: true
                    }
                }
            }
        });

        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: "Account is inactive or no longer exists."
            });
        }

        req.user = {
            id: user.id,
            username: user.username,
            role: user.role,
            fullName: user.studentProfile?.fullName ?? user.fullName ?? null,
            email: user.studentProfile?.email ?? user.email ?? null,
            isActive: user.isActive
        };

        return next();
    } catch (error) {
        console.error("Authentication middleware error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to verify authentication."
        });
    }
}

export function requireRole(...allowedRoles: UserRole[]) {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to access this resource."
            });
        }

        return next();
    };
}
