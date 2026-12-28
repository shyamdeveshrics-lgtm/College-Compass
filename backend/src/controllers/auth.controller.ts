import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
import { getUserById, loginUser } from "../services/auth.service.js";
import { cleanString, isValidEmail, isValidPassword } from "../utils/validation.js";

export async function login(req: Request, res: Response) {
    try {
        const { username, password, role, rememberMe } = req.body ?? {};

        if (
            typeof username !== "string" ||
            typeof password !== "string" ||
            !username.trim() ||
            !password ||
            !["STUDENT", "ADMIN"].includes(role)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please select an account category and provide valid login details."
            });
        }

        const result = await loginUser(
            username.trim(),
            password,
            Boolean(rememberMe)
        );

        if (!result) {
            return res.status(401).json({
                success: false,
                message: "Invalid username or password."
            });
        }

        if (result.user.role !== role) {
            return res.status(403).json({
                success: false,
                message: `This username belongs to ${result.user.role === "ADMIN" ? "an Administrator" : "a Student"} account. Please select ${result.user.role === "ADMIN" ? "Admin" : "Student"} above to continue.`
            });
        }

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            data: result
        });
    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({
            success: false,
            message: "An internal server error occurred."
        });
    }
}

export async function getMe(req: Request, res: Response) {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        const user = await getUserById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User account not found."
            });
        }

        return res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        console.error("Get current user error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to load account details."
        });
    }
}

export async function updateMe(req: Request, res: Response) {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        const fullName = cleanString(req.body?.fullName, 120);
        const email = cleanString(req.body?.email, 160);

        if (email && !isValidEmail(email)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address."
            });
        }

        const updated = await prisma.user.update({
            where: { id: req.user.id },
            data: {
                ...(fullName !== null ? { fullName } : {}),
                ...(email !== null ? { email } : {})
            },
            select: {
                id: true,
                username: true,
                role: true,
                fullName: true,
                email: true,
                isActive: true,
                updatedAt: true
            }
        });

        return res.status(200).json({
            success: true,
            message: "Account updated successfully.",
            data: updated
        });
    } catch (error) {
        console.error("Update account error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to update account details."
        });
    }
}

export async function changePassword(req: Request, res: Response) {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        const { currentPassword, newPassword } = req.body ?? {};
        if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
            return res.status(400).json({
                success: false,
                message: "Current and new passwords are required."
            });
        }

        if (!isValidPassword(newPassword)) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 6 characters long."
            });
        }

        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: { id: true, passwordHash: true }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Account not found."
            });
        }

        const matches = await bcrypt.compare(currentPassword, user.passwordHash);
        if (!matches) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        const passwordHash = await bcrypt.hash(newPassword, 10);
        await prisma.user.update({
            where: { id: user.id },
            data: { passwordHash }
        });

        return res.status(200).json({
            success: true,
            message: "Password updated successfully."
        });
    } catch (error) {
        console.error("Change password error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to update password."
        });
    }
}
