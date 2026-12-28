import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import {
    cleanString,
    COUNSELING_TYPES,
    generateReferenceCode,
    isValidEmail,
    parseOptionalDate,
    parseOptionalInt
} from "../utils/validation.js";

export async function getStudentDashboard(req: Request, res: Response) {
    try {
        const userId = req.user!.id;

        const [
            profile,
            inquiries,
            sessions,
            recommendedColleges,
            recommendedCourses,
            totalColleges,
            totalCourses
        ] = await Promise.all([
            prisma.studentProfile.findUnique({ where: { userId } }),
            prisma.inquiry.findMany({
                where: { studentId: userId },
                orderBy: { createdAt: "desc" },
                take: 5,
                include: {
                    college: { select: { id: true, name: true, shortName: true, city: true } },
                    course: { select: { id: true, name: true, stream: true } }
                }
            }),
            prisma.counselingSession.findMany({
                where: { studentId: userId },
                orderBy: [{ scheduledAt: "asc" }, { createdAt: "desc" }],
                take: 5
            }),
            prisma.college.findMany({
                where: { isActive: true },
                orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
                take: 4,
                include: {
                    _count: { select: { courses: true } }
                }
            }),
            prisma.course.findMany({
                where: { isActive: true },
                orderBy: { name: "asc" },
                take: 4,
                include: {
                    _count: { select: { colleges: true } }
                }
            }),
            prisma.college.count({ where: { isActive: true } }),
            prisma.course.count({ where: { isActive: true } })
        ]);

        const [inquiryCounts, activeCounselingCount] = await Promise.all([
            prisma.inquiry.groupBy({
                by: ["status"],
                where: { studentId: userId },
                _count: true
            }),
            prisma.counselingSession.count({
                where: {
                    studentId: userId,
                    status: { in: ["REQUESTED", "APPROVED", "SCHEDULED"] }
                }
            })
        ]);

        const totalInquiries = inquiryCounts.reduce((sum, item) => sum + item._count, 0);
        const activeInquiries = inquiryCounts
            .filter((item) => !["CLOSED", "JOINED"].includes(item.status))
            .reduce((sum, item) => sum + item._count, 0);

        // Simple profile completion calculation
        const profileFields = [
            profile?.fullName,
            profile?.email,
            profile?.phone,
            profile?.city,
            profile?.currentEducation,
            profile?.graduationYear,
            profile?.preferredStream,
            profile?.parentName
        ];
        const filledCount = profileFields.filter(Boolean).length;
        const profileCompletion = Math.round((filledCount / profileFields.length) * 100);

        return res.status(200).json({
            success: true,
            data: {
                profile,
                stats: {
                    totalInquiries,
                    activeInquiries,
                    activeCounselingCount,
                    totalColleges,
                    totalCourses,
                    profileCompletion
                },
                recentInquiries: inquiries,
                upcomingSessions: sessions,
                recommendedColleges,
                recommendedCourses
            }
        });
    } catch (error) {
        console.error("Student dashboard error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to load student dashboard."
        });
    }
}

export async function getStudentProfile(req: Request, res: Response) {
    try {
        const userId = req.user!.id;

        const profile = await prisma.studentProfile.findUnique({
            where: { userId },
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                        role: true,
                        isActive: true,
                        createdAt: true
                    }
                }
            }
        });

        if (!profile) {
            const user = await prisma.user.findUnique({
                where: { id: userId },
                select: {
                    id: true,
                    username: true,
                    role: true,
                    fullName: true,
                    email: true,
                    isActive: true,
                    createdAt: true
                }
            });

            return res.status(200).json({
                success: true,
                data: {
                    userId,
                    fullName: user?.fullName ?? user?.username ?? "",
                    email: user?.email ?? "",
                    phone: "",
                    city: "",
                    state: "Tamil Nadu",
                    currentEducation: "",
                    graduationYear: null,
                    boardOfStudy: "",
                    percentage: "",
                    preferredStream: "",
                    preferredCity: "",
                    parentName: "",
                    parentPhone: "",
                    user
                }
            });
        }

        return res.status(200).json({
            success: true,
            data: profile
        });
    } catch (error) {
        console.error("Get student profile error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to load student profile."
        });
    }
}

export async function updateStudentProfile(req: Request, res: Response) {
    try {
        const userId = req.user!.id;
        const fullName = cleanString(req.body?.fullName, 120);
        const email = cleanString(req.body?.email, 160);
        const phone = cleanString(req.body?.phone, 30);
        const city = cleanString(req.body?.city, 80);
        const state = cleanString(req.body?.state, 80) ?? "Tamil Nadu";
        const currentEducation = cleanString(req.body?.currentEducation, 120);
        const graduationYear = parseOptionalInt(req.body?.graduationYear);
        const boardOfStudy = cleanString(req.body?.boardOfStudy, 80);
        const percentage = cleanString(req.body?.percentage, 30);
        const preferredStream = cleanString(req.body?.preferredStream, 80);
        const preferredCity = cleanString(req.body?.preferredCity, 80);
        const parentName = cleanString(req.body?.parentName, 120);
        const parentPhone = cleanString(req.body?.parentPhone, 30);

        if (!fullName) {
            return res.status(400).json({
                success: false,
                message: "Full name is required."
            });
        }

        if (email && !isValidEmail(email)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address."
            });
        }

        if (graduationYear !== null && (graduationYear < 2015 || graduationYear > 2035)) {
            return res.status(400).json({
                success: false,
                message: "Graduation year must be between 2015 and 2035."
            });
        }

        const profile = await prisma.$transaction(async (tx) => {
            await tx.user.update({
                where: { id: userId },
                data: {
                    fullName,
                    ...(email !== null ? { email } : {})
                }
            });

            return tx.studentProfile.upsert({
                where: { userId },
                create: {
                    userId,
                    fullName,
                    email,
                    phone,
                    city,
                    state,
                    currentEducation,
                    graduationYear,
                    boardOfStudy,
                    percentage,
                    preferredStream,
                    preferredCity,
                    parentName,
                    parentPhone
                },
                update: {
                    fullName,
                    email,
                    phone,
                    city,
                    state,
                    currentEducation,
                    graduationYear,
                    boardOfStudy,
                    percentage,
                    preferredStream,
                    preferredCity,
                    parentName,
                    parentPhone
                },
                include: {
                    user: {
                        select: {
                            id: true,
                            username: true,
                            role: true,
                            isActive: true
                        }
                    }
                }
            });
        });

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            data: profile
        });
    } catch (error) {
        console.error("Update student profile error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to save profile changes."
        });
    }
}

export async function listStudentInquiries(req: Request, res: Response) {
    try {
        const userId = req.user!.id;

        const inquiries = await prisma.inquiry.findMany({
            where: { studentId: userId },
            orderBy: { createdAt: "desc" },
            include: {
                college: {
                    select: { id: true, name: true, shortName: true, city: true, category: true }
                },
                course: {
                    select: { id: true, name: true, stream: true, duration: true }
                }
            }
        });

        return res.status(200).json({
            success: true,
            data: inquiries
        });
    } catch (error) {
        console.error("List student inquiries error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to load your inquiries."
        });
    }
}

export async function createStudentInquiry(req: Request, res: Response) {
    try {
        const userId = req.user!.id;
        const collegeId = cleanString(req.body?.collegeId, 80);
        const courseId = cleanString(req.body?.courseId, 80);
        const preferredCollegeText = cleanString(req.body?.preferredCollegeText, 160);
        const preferredCourseText = cleanString(req.body?.preferredCourseText, 160);
        const message = cleanString(req.body?.message, 1500);

        if (!collegeId && !preferredCollegeText) {
            return res.status(400).json({
                success: false,
                message: "Please select a preferred college."
            });
        }

        if (!courseId && !preferredCourseText) {
            return res.status(400).json({
                success: false,
                message: "Please select a preferred course."
            });
        }

        if (collegeId) {
            const exists = await prisma.college.findUnique({ where: { id: collegeId }, select: { id: true } });
            if (!exists) {
                return res.status(400).json({
                    success: false,
                    message: "Selected college was not found."
                });
            }
        }

        if (courseId) {
            const exists = await prisma.course.findUnique({ where: { id: courseId }, select: { id: true } });
            if (!exists) {
                return res.status(400).json({
                    success: false,
                    message: "Selected course was not found."
                });
            }
        }

        const inquiry = await prisma.inquiry.create({
            data: {
                referenceCode: generateReferenceCode("INQ"),
                studentId: userId,
                collegeId,
                courseId,
                preferredCollegeText,
                preferredCourseText,
                message,
                status: "PENDING"
            },
            include: {
                college: { select: { id: true, name: true, shortName: true, city: true } },
                course: { select: { id: true, name: true, stream: true } }
            }
        });

        return res.status(201).json({
            success: true,
            message: "Admission inquiry submitted successfully.",
            data: inquiry
        });
    } catch (error) {
        console.error("Create inquiry error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to submit admission inquiry."
        });
    }
}

export async function listStudentCounseling(req: Request, res: Response) {
    try {
        const userId = req.user!.id;

        const sessions = await prisma.counselingSession.findMany({
            where: { studentId: userId },
            orderBy: { createdAt: "desc" }
        });

        return res.status(200).json({
            success: true,
            data: sessions
        });
    } catch (error) {
        console.error("List student counseling error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to load counseling sessions."
        });
    }
}

export async function createStudentCounseling(req: Request, res: Response) {
    try {
        const userId = req.user!.id;
        const topic = cleanString(req.body?.topic, 200);
        const counselingType = String(req.body?.counselingType ?? "PHONE").toUpperCase();
        const preferredDate = parseOptionalDate(req.body?.preferredDate);
        const studentNotes = cleanString(req.body?.studentNotes, 1000);

        if (!topic) {
            return res.status(400).json({
                success: false,
                message: "Please provide a counseling topic."
            });
        }

        if (!COUNSELING_TYPES.includes(counselingType as (typeof COUNSELING_TYPES)[number])) {
            return res.status(400).json({
                success: false,
                message: "Invalid counseling mode selected."
            });
        }

        const session = await prisma.counselingSession.create({
            data: {
                referenceCode: generateReferenceCode("CSL"),
                studentId: userId,
                topic,
                counselingType: counselingType as (typeof COUNSELING_TYPES)[number],
                preferredDate,
                studentNotes,
                status: "REQUESTED"
            }
        });

        return res.status(201).json({
            success: true,
            message: "Counseling request submitted successfully.",
            data: session
        });
    } catch (error) {
        console.error("Create counseling error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to submit counseling request."
        });
    }
}
