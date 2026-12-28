import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";

async function main() {
    const username = process.env.ADMIN_USERNAME?.trim();
    const password = process.env.ADMIN_PASSWORD;
    const fullName = process.env.ADMIN_FULL_NAME?.trim() || "College Compass Admin";
    const email = process.env.ADMIN_EMAIL?.trim() || null;

    if (!username || !password) {
        console.error(
            "Missing ADMIN_USERNAME or ADMIN_PASSWORD environment variables."
        );
        console.error(
            "Example: ADMIN_USERNAME=cc_admin ADMIN_PASSWORD='YourStrongPassword' npm run init:admin"
        );
        process.exit(1);
    }

    if (password.length < 8) {
        console.error("ADMIN_PASSWORD must be at least 8 characters long.");
        process.exit(1);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const existing = await prisma.user.findUnique({ where: { username } });

    if (existing) {
        await prisma.user.update({
            where: { username },
            data: {
                passwordHash,
                role: "ADMIN",
                fullName,
                email,
                isActive: true
            }
        });
        console.log(`Updated existing ADMIN account: ${username}`);
    } else {
        await prisma.user.create({
            data: {
                username,
                passwordHash,
                role: "ADMIN",
                fullName,
                email,
                isActive: true
            }
        });
        console.log(`Created ADMIN account: ${username}`);
    }
}

main()
    .catch((err) => {
        console.error("Failed to initialize admin account:", err);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
