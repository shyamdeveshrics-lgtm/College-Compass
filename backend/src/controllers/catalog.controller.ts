import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { cleanString } from "../utils/validation.js";

export async function listColleges(req: Request, res: Response) {
    try {
        const search = cleanString(req.query.search, 100);
        const city = cleanString(req.query.city, 80);
        const category = cleanString(req.query.category, 80);
        const courseId = cleanString(req.query.courseId, 80);

        const colleges = await prisma.college.findMany({
            where: {
                isActive: true,
                ...(city ? { city: { equals: city, mode: "insensitive" } } : {}),
                ...(category ? { category: { equals: category, mode: "insensitive" } } : {}),
                ...(courseId ? { courses: { some: { courseId } } } : {}),
                ...(search
                    ? {
                        OR: [
                            { name: { contains: search, mode: "insensitive" } },
                            { shortName: { contains: search, mode: "insensitive" } },
                            { city: { contains: search, mode: "insensitive" } },
                            { category: { contains: search, mode: "insensitive" } },
                            { type: { contains: search, mode: "insensitive" } }
                        ]
                    }
                    : {})
            },
            orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
            include: {
                courses: {
                    include: {
                        course: {
                            select: {
                                id: true,
                                name: true,
                                code: true,
                                stream: true,
                                level: true,
                                duration: true
                            }
                        }
                    }
                },
                _count: {
                    select: {
                        courses: true,
                        inquiries: true
                    }
                }
            }
        });

        return res.status(200).json({
            success: true,
            data: colleges
        });
    } catch (error) {
        console.error("List colleges error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to load colleges."
        });
    }
}

export async function getCollegeById(req: Request, res: Response) {
    try {
        const id = String(req.params.id ?? "").trim();
        if (!id) {
            return res.status(400).json({
                success: false,
                message: "College ID is required."
            });
        }

        const college = await prisma.college.findFirst({
            where: {
                OR: [{ id }, { slug: id }],
                isActive: true
            },
            include: {
                courses: {
                    include: {
                        course: true
                    },
                    orderBy: {
                        course: { name: "asc" }
                    }
                }
            }
        });

        if (!college) {
            return res.status(404).json({
                success: false,
                message: "College not found."
            });
        }

        return res.status(200).json({
            success: true,
            data: college
        });
    } catch (error) {
        console.error("Get college error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to load college details."
        });
    }
}

export async function listCourses(req: Request, res: Response) {
    try {
        const search = cleanString(req.query.search, 100);
        const stream = cleanString(req.query.stream, 80);
        const level = cleanString(req.query.level, 40);

        const courses = await prisma.course.findMany({
            where: {
                isActive: true,
                ...(stream ? { stream: { equals: stream, mode: "insensitive" } } : {}),
                ...(level ? { level: { equals: level, mode: "insensitive" } } : {}),
                ...(search
                    ? {
                        OR: [
                            { name: { contains: search, mode: "insensitive" } },
                            { code: { contains: search, mode: "insensitive" } },
                            { stream: { contains: search, mode: "insensitive" } },
                            { description: { contains: search, mode: "insensitive" } }
                        ]
                    }
                    : {})
            },
            orderBy: [{ stream: "asc" }, { name: "asc" }],
            include: {
                colleges: {
                    where: { college: { isActive: true } },
                    include: {
                        college: {
                            select: {
                                id: true,
                                name: true,
                                shortName: true,
                                slug: true,
                                city: true,
                                type: true,
                                feesRange: true
                            }
                        }
                    }
                }
            }
        });

        return res.status(200).json({
            success: true,
            data: courses
        });
    } catch (error) {
        console.error("List courses error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to load courses."
        });
    }
}

export async function getCatalogMeta(req: Request, res: Response) {
    try {
        const [cities, categories, streams] = await Promise.all([
            prisma.college.findMany({
                where: { isActive: true },
                select: { city: true },
                distinct: ["city"],
                orderBy: { city: "asc" }
            }),
            prisma.college.findMany({
                where: { isActive: true },
                select: { category: true },
                distinct: ["category"],
                orderBy: { category: "asc" }
            }),
            prisma.course.findMany({
                where: { isActive: true },
                select: { stream: true },
                distinct: ["stream"],
                orderBy: { stream: "asc" }
            })
        ]);

        return res.status(200).json({
            success: true,
            data: {
                cities: cities.map((c) => c.city),
                categories: categories.map((c) => c.category),
                streams: streams.map((s) => s.stream)
            }
        });
    } catch (error) {
        console.error("Catalog meta error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to load catalog filters."
        });
    }
}
