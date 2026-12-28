import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { prisma } from "./config/prisma.js";
import authRoutes from "./routes/auth.routes.js";
import catalogRoutes from "./routes/catalog.routes.js";
import studentRoutes from "./routes/student.routes.js";
import adminRoutes from "./routes/admin.routes.js";

dotenv.config();

const app = express();

// Allowed CORS origins (no wildcards; supports comma-separated CORS_ORIGIN env var)
const defaultOrigins = [
    "http://localhost:5173",
    "https://college-compass-wheat.vercel.app"
];
const configuredOrigins = (process.env.CORS_ORIGIN ?? "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter((origin) => origin && origin !== "*");

const allowedOrigins = Array.from(new Set([...defaultOrigins, ...configuredOrigins]));

app.use(
    cors({
        origin(origin, callback) {
            if (!origin || allowedOrigins.includes(origin.replace(/\/+$/, ""))) {
                return callback(null, true);
            }
            return callback(new Error(`Origin ${origin} is not allowed by CORS policy.`));
        },
        credentials: true
    })
);

app.use(express.json({ limit: "1mb" }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/catalog", catalogRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/admin", adminRoutes);

// Backend status
app.get("/", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "CollegeCompass Backend is running!"
    });
});

// Database connection status
app.get("/api/health/db", async (_req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;

        res.status(200).json({
            success: true,
            message: "Neon PostgreSQL connected successfully!"
        });
    } catch (error) {
        console.error("Database connection failed:", error);

        res.status(500).json({
            success: false,
            message: "Database connection failed."
        });
    }
});

// 404 handler for unknown API routes
app.use("/api", (_req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found."
    });
});

// Global error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error("Unhandled server error:", err.message);
    res.status(500).json({
        success: false,
        message: "An unexpected server error occurred."
    });
});

const PORT = Number(process.env.PORT) || 5000;
const HOST = "0.0.0.0";

app.listen(PORT, HOST, () => {
    console.log(`CollegeCompass server running on http://${HOST}:${PORT}`);
});
