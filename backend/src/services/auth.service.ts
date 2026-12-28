import "dotenv/config";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";

export async function loginUser(
    username: string,
    password: string,
    rememberMe = false
) {
    const user = await prisma.user.findUnique({
        where: { username },
        select: {
            id: true,
            username: true,
            passwordHash: true,
            role: true,
            fullName: true,
            email: true,
            isActive: true,
            studentProfile: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    phone: true,
                    city: true,
                    state: true,
                    currentEducation: true,
                    graduationYear: true
                }
            }
        }
    });

    if (!user || !user.isActive) {
        return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
        return null;
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        throw new Error("JWT_SECRET is not configured.");
    }

    const token = jwt.sign(
        { role: user.role },
        jwtSecret,
        {
            subject: user.id,
            expiresIn: rememberMe ? "7d" : "1d"
        }
    );

    return {
        token,
        user: {
            id: user.id,
            username: user.username,
            role: user.role,
            fullName: user.studentProfile?.fullName ?? user.fullName ?? user.username,
            email: user.studentProfile?.email ?? user.email ?? null,
            isActive: user.isActive,
            studentProfile: user.studentProfile
        }
    };
}

export async function getUserById(userId: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            username: true,
            role: true,
            fullName: true,
            email: true,
            isActive: true,
            createdAt: true,
            updatedAt: true,
            studentProfile: true
        }
    });

    if (!user || !user.isActive) {
        return null;
    }

    return {
        ...user,
        fullName: user.studentProfile?.fullName ?? user.fullName ?? user.username,
        email: user.studentProfile?.email ?? user.email ?? null
    };
}
