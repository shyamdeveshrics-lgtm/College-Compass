import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
import {
    cleanString,
    COUNSELING_STATUSES,
    INQUIRY_STATUSES,
    isValidEmail,
    isValidPassword,
    isValidUsername,
    parseOptionalDate,
    parseOptionalInt,
    parseStringArray,
    slugify
} from "../utils/validation.js";

// ==================== DASHBOARD ====================

export async function getAdminDashboard(req: Request, res: Response) {
    try {
        const [
            totalStudents,
            activeStudents,
            totalColleges,
            totalCourses,
            totalInquiries,
            pendingInquiries,
            joinedInquiries,
            waitingListInquiries,
            upcomingCounselingCount,
            recentInquiries,
            recentCounseling
        ] = await Promise.all([
            prisma.user.count({ where: { role: "STUDENT" } }),
            prisma.user.count({ where: { role: "STUDENT", isActive: true } }),
            prisma.college.count(),
            prisma.course.count(),
            prisma.inquiry.count(),
            prisma.inquiry.count({ where: { status: "PENDING" } }),
            prisma.inquiry.count({ where: { status: "JOINED" } }),
            prisma.inquiry.count({ where: { status: "WAITING_LIST" } }),
            prisma.counselingSession.count({
                where: { status: { in: ["REQUESTED", "APPROVED", "SCHEDULED"] } }
            }),
            prisma.inquiry.findMany({
                orderBy: { createdAt: "desc" },
                take: 6,
                include: {
                    student: {
                        select: {
                            id: true,
                            username: true,
                            fullName: true,
                            studentProfile: { select: { fullName: true, phone: true, city: true } }
                        }
                    },
                    college: { select: { id: true, name: true, shortName: true } },
                    course: { select: { id: true, name: true } }
                }
            }),
            prisma.counselingSession.findMany({
                orderBy: [{ scheduledAt: "asc" }, { createdAt: "desc" }],
                take: 5,
                include: {
                    student: {
                        select: {
                            id: true,
                            username: true,
                            fullName: true,
                            studentProfile: { select: { fullName: true, phone: true } }
                        }
                    }
                }
            })
        ]);

        return res.status(200).json({
            success: true,
            data: {
                stats: {
                    totalStudents,
                    activeStudents,
                    totalColleges,
                    totalCourses,
                    totalInquiries,
                    pendingInquiries,
                    joinedInquiries,
                    waitingListInquiries,
                    upcomingCounselingCount
                },
                recentInquiries,
                recentCounseling
            }
        });
    } catch (error) {
        console.error("Admin dashboard error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to load admin dashboard."
        });
    }
}

// ==================== STUDENTS ====================

export async function listStudents(req: Request, res: Response) {
    try {
        const search = cleanString(req.query.search, 100);
        const statusParam = cleanString(req.query.status, 20);

        const isActiveFilter =
            statusParam === "active"
                ? true
                : statusParam === "inactive"
                    ? false
                    : undefined;

        const students = await prisma.user.findMany({
            where: {
                role: "STUDENT",
                ...(isActiveFilter !== undefined ? { isActive: isActiveFilter } : {}),
                ...(search
                    ? {
                        OR: [
                            { username: { contains: search, mode: "insensitive" } },
                            { fullName: { contains: search, mode: "insensitive" } },
                            { email: { contains: search, mode: "insensitive" } },
                            { studentProfile: { fullName: { contains: search, mode: "insensitive" } } },
                            { studentProfile: { city: { contains: search, mode: "insensitive" } } },
                            { studentProfile: { phone: { contains: search, mode: "insensitive" } } }
                        ]
                    }
                    : {})
            },
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                username: true,
                role: true,
                fullName: true,
                email: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
                studentProfile: true,
                _count: {
                    select: {
                        inquiries: true,
                        counselingSessions: true
                    }
                }
            }
        });

        return res.status(200).json({
            success: true,
            data: students
        });
    } catch (error) {
        console.error("List students error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to load students."
        });
    }
}

export async function createStudent(req: Request, res: Response) {
    try {
        const username = cleanString(req.body?.username, 40);
        const password = typeof req.body?.password === "string" ? req.body.password : "";
        const fullName = cleanString(req.body?.fullName, 120);
        const email = cleanString(req.body?.email, 160);
        const phone = cleanString(req.body?.phone, 30);
        const city = cleanString(req.body?.city, 80);
        const state = cleanString(req.body?.state, 80) ?? "Tamil Nadu";
        const currentEducation = cleanString(req.body?.currentEducation, 120);
        const graduationYear = parseOptionalInt(req.body?.graduationYear);
        const preferredStream = cleanString(req.body?.preferredStream, 80);
        const parentName = cleanString(req.body?.parentName, 120);
        const parentPhone = cleanString(req.body?.parentPhone, 30);

        if (!username || !isValidUsername(username)) {
            return res.status(400).json({
                success: false,
                message: "Username must be 3–40 characters (letters, numbers, dot, underscore, hyphen)."
            });
        }

        if (!isValidPassword(password)) {
            return res.status(400).json({
                success: false,
                message: "Temporary password must be at least 6 characters long."
            });
        }

        if (!fullName) {
            return res.status(400).json({
                success: false,
                message: "Student full name is required."
            });
        }

        if (email && !isValidEmail(email)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        const existing = await prisma.user.findUnique({ where: { username } });
        if (existing) {
            return res.status(409).json({
                success: false,
                message: "A user with this username already exists."
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const student = await prisma.user.create({
            data: {
                username,
                passwordHash,
                role: "STUDENT",
                fullName,
                email,
                isActive: true,
                studentProfile: {
                    create: {
                        fullName,
                        email,
                        phone,
                        city,
                        state,
                        currentEducation,
                        graduationYear,
                        preferredStream,
                        parentName,
                        parentPhone
                    }
                }
            },
            select: {
                id: true,
                username: true,
                role: true,
                fullName: true,
                email: true,
                isActive: true,
                createdAt: true,
                studentProfile: true
            }
        });

        return res.status(201).json({
            success: true,
            message: "Student account created successfully.",
            data: student
        });
    } catch (error) {
        console.error("Create student error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to create student account."
        });
    }
}

export async function updateStudent(req: Request, res: Response) {
    try {
        const id = String(req.params.id ?? "").trim();
        const existing = await prisma.user.findFirst({
            where: { id, role: "STUDENT" },
            include: { studentProfile: true }
        });

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Student account not found."
            });
        }

        const fullName = cleanString(req.body?.fullName, 120) ?? existing.fullName ?? existing.username;
        const email = cleanString(req.body?.email, 160);
        const phone = cleanString(req.body?.phone, 30);
        const city = cleanString(req.body?.city, 80);
        const state = cleanString(req.body?.state, 80) ?? "Tamil Nadu";
        const currentEducation = cleanString(req.body?.currentEducation, 120);
        const graduationYear = parseOptionalInt(req.body?.graduationYear);
        const preferredStream = cleanString(req.body?.preferredStream, 80);
        const parentName = cleanString(req.body?.parentName, 120);
        const parentPhone = cleanString(req.body?.parentPhone, 30);
        const newPassword = typeof req.body?.newPassword === "string" && req.body.newPassword.length > 0
            ? req.body.newPassword
            : null;

        if (email && !isValidEmail(email)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address."
            });
        }

        if (newPassword && !isValidPassword(newPassword)) {
            return res.status(400).json({
                success: false,
                message: "Reset password must be at least 6 characters long."
            });
        }

        const passwordHash = newPassword ? await bcrypt.hash(newPassword, 10) : undefined;

        const updated = await prisma.user.update({
            where: { id },
            data: {
                fullName,
                email,
                ...(passwordHash ? { passwordHash } : {}),
                studentProfile: {
                    upsert: {
                        create: {
                            fullName,
                            email,
                            phone,
                            city,
                            state,
                            currentEducation,
                            graduationYear,
                            preferredStream,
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
                            preferredStream,
                            parentName,
                            parentPhone
                        }
                    }
                }
            },
            select: {
                id: true,
                username: true,
                role: true,
                fullName: true,
                email: true,
                isActive: true,
                updatedAt: true,
                studentProfile: true
            }
        });

        return res.status(200).json({
            success: true,
            message: "Student account updated successfully.",
            data: updated
        });
    } catch (error) {
        console.error("Update student error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to update student account."
        });
    }
}

export async function toggleStudentStatus(req: Request, res: Response) {
    try {
        const id = String(req.params.id ?? "").trim();
        const isActive = req.body?.isActive;

        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isActive boolean field is required."
            });
        }

        const existing = await prisma.user.findFirst({ where: { id, role: "STUDENT" } });
        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Student account not found."
            });
        }

        const updated = await prisma.user.update({
            where: { id },
            data: { isActive },
            select: {
                id: true,
                username: true,
                isActive: true
            }
        });

        return res.status(200).json({
            success: true,
            message: `Student account ${isActive ? "activated" : "deactivated"} successfully.`,
            data: updated
        });
    } catch (error) {
        console.error("Toggle student status error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to update student status."
        });
    }
}

// ==================== COLLEGES ====================

export async function adminListColleges(req: Request, res: Response) {
    try {
        const search = cleanString(req.query.search, 100);
        const colleges = await prisma.college.findMany({
            where: search
                ? {
                    OR: [
                        { name: { contains: search, mode: "insensitive" } },
                        { shortName: { contains: search, mode: "insensitive" } },
                        { city: { contains: search, mode: "insensitive" } },
                        { category: { contains: search, mode: "insensitive" } }
                    ]
                }
                : undefined,
            orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
            include: {
                courses: {
                    include: {
                        course: { select: { id: true, name: true, code: true, stream: true, level: true } }
                    }
                },
                _count: {
                    select: { inquiries: true, courses: true }
                }
            }
        });

        return res.status(200).json({
            success: true,
            data: colleges
        });
    } catch (error) {
        console.error("Admin list colleges error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to load colleges."
        });
    }
}

export async function createCollege(req: Request, res: Response) {
    try {
        const name = cleanString(req.body?.name, 180);
        const city = cleanString(req.body?.city, 80);
        const type = cleanString(req.body?.type, 80) ?? "Private University";
        const category = cleanString(req.body?.category, 80) ?? "Multi-Disciplinary";

        if (!name || !city) {
            return res.status(400).json({
                success: false,
                message: "College name and city are required."
            });
        }

        const baseSlug = slugify(name);
        const existingSlug = await prisma.college.findUnique({ where: { slug: baseSlug } });
        const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

        const courseIds = Array.isArray(req.body?.courseIds)
            ? req.body.courseIds.filter((id: unknown): id is string => typeof id === "string" && id.trim().length > 0)
            : [];

        const college = await prisma.college.create({
            data: {
                name,
                shortName: cleanString(req.body?.shortName, 80),
                slug,
                city,
                state: cleanString(req.body?.state, 80) ?? "Tamil Nadu",
                type,
                category,
                accreditation: cleanString(req.body?.accreditation, 120),
                establishedYear: parseOptionalInt(req.body?.establishedYear),
                feesRange: cleanString(req.body?.feesRange, 100),
                website: cleanString(req.body?.website, 200),
                email: cleanString(req.body?.email, 160),
                phone: cleanString(req.body?.phone, 40),
                address: cleanString(req.body?.address, 300),
                description: cleanString(req.body?.description, 2000),
                highlights: parseStringArray(req.body?.highlights),
                admissionCriteria: cleanString(req.body?.admissionCriteria, 1000),
                isFeatured: Boolean(req.body?.isFeatured),
                isActive: req.body?.isActive !== undefined ? Boolean(req.body.isActive) : true,
                ...(courseIds.length > 0
                    ? {
                        courses: {
                            create: courseIds.map((courseId: string) => ({ courseId }))
                        }
                    }
                    : {})
            },
            include: {
                courses: { include: { course: { select: { id: true, name: true, stream: true } } } }
            }
        });

        return res.status(201).json({
            success: true,
            message: "College added successfully.",
            data: college
        });
    } catch (error) {
        console.error("Create college error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to create college."
        });
    }
}

export async function updateCollege(req: Request, res: Response) {
    try {
        const id = String(req.params.id ?? "").trim();
        const existing = await prisma.college.findUnique({ where: { id } });
        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "College not found."
            });
        }

        const name = cleanString(req.body?.name, 180) ?? existing.name;
        const city = cleanString(req.body?.city, 80) ?? existing.city;

        const courseIds = Array.isArray(req.body?.courseIds)
            ? req.body.courseIds.filter((cid: unknown): cid is string => typeof cid === "string" && cid.trim().length > 0)
            : null;

        const updated = await prisma.$transaction(async (tx) => {
            if (courseIds !== null) {
                await tx.collegeCourse.deleteMany({ where: { collegeId: id } });
                if (courseIds.length > 0) {
                    await tx.collegeCourse.createMany({
                        data: courseIds.map((courseId: string) => ({ collegeId: id, courseId })),
                        skipDuplicates: true
                    });
                }
            }

            return tx.college.update({
                where: { id },
                data: {
                    name,
                    shortName: cleanString(req.body?.shortName, 80),
                    city,
                    state: cleanString(req.body?.state, 80) ?? existing.state,
                    type: cleanString(req.body?.type, 80) ?? existing.type,
                    category: cleanString(req.body?.category, 80) ?? existing.category,
                    accreditation: cleanString(req.body?.accreditation, 120),
                    establishedYear: parseOptionalInt(req.body?.establishedYear),
                    feesRange: cleanString(req.body?.feesRange, 100),
                    website: cleanString(req.body?.website, 200),
                    email: cleanString(req.body?.email, 160),
                    phone: cleanString(req.body?.phone, 40),
                    address: cleanString(req.body?.address, 300),
                    description: cleanString(req.body?.description, 2000),
                    highlights: parseStringArray(req.body?.highlights),
                    admissionCriteria: cleanString(req.body?.admissionCriteria, 1000),
                    isFeatured: req.body?.isFeatured !== undefined ? Boolean(req.body.isFeatured) : existing.isFeatured,
                    isActive: req.body?.isActive !== undefined ? Boolean(req.body.isActive) : existing.isActive
                },
                include: {
                    courses: { include: { course: { select: { id: true, name: true, stream: true } } } }
                }
            });
        });

        return res.status(200).json({
            success: true,
            message: "College updated successfully.",
            data: updated
        });
    } catch (error) {
        console.error("Update college error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to update college."
        });
    }
}

export async function deleteCollege(req: Request, res: Response) {
    try {
        const id = String(req.params.id ?? "").trim();
        const existing = await prisma.college.findUnique({ where: { id } });
        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "College not found."
            });
        }

        await prisma.college.delete({ where: { id } });

        return res.status(200).json({
            success: true,
            message: "College deleted successfully."
        });
    } catch (error) {
        console.error("Delete college error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to delete college."
        });
    }
}

// ==================== COURSES ====================

export async function adminListCourses(req: Request, res: Response) {
    try {
        const search = cleanString(req.query.search, 100);
        const courses = await prisma.course.findMany({
            where: search
                ? {
                    OR: [
                        { name: { contains: search, mode: "insensitive" } },
                        { code: { contains: search, mode: "insensitive" } },
                        { stream: { contains: search, mode: "insensitive" } }
                    ]
                }
                : undefined,
            orderBy: [{ stream: "asc" }, { name: "asc" }],
            include: {
                colleges: {
                    include: {
                        college: { select: { id: true, name: true, shortName: true, city: true } }
                    }
                },
                _count: { select: { colleges: true, inquiries: true } }
            }
        });

        return res.status(200).json({
            success: true,
            data: courses
        });
    } catch (error) {
        console.error("Admin list courses error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to load courses."
        });
    }
}

export async function createCourse(req: Request, res: Response) {
    try {
        const name = cleanString(req.body?.name, 160);
        const stream = cleanString(req.body?.stream, 80);
        const duration = cleanString(req.body?.duration, 60) ?? "4 Years";
        const code = cleanString(req.body?.code, 30);

        if (!name || !stream) {
            return res.status(400).json({
                success: false,
                message: "Course name and stream are required."
            });
        }

        if (code) {
            const existingCode = await prisma.course.findUnique({ where: { code } });
            if (existingCode) {
                return res.status(409).json({
                    success: false,
                    message: "A course with this code already exists."
                });
            }
        }

        const collegeIds = Array.isArray(req.body?.collegeIds)
            ? req.body.collegeIds.filter((cid: unknown): cid is string => typeof cid === "string" && cid.trim().length > 0)
            : [];

        const course = await prisma.course.create({
            data: {
                name,
                code,
                stream,
                level: cleanString(req.body?.level, 20) ?? "UG",
                duration,
                eligibility: cleanString(req.body?.eligibility, 500),
                feesRange: cleanString(req.body?.feesRange, 100),
                description: cleanString(req.body?.description, 1500),
                careerOptions: cleanString(req.body?.careerOptions, 800),
                isActive: req.body?.isActive !== undefined ? Boolean(req.body.isActive) : true,
                ...(collegeIds.length > 0
                    ? {
                        colleges: {
                            create: collegeIds.map((collegeId: string) => ({ collegeId }))
                        }
                    }
                    : {})
            },
            include: {
                colleges: { include: { college: { select: { id: true, name: true, city: true } } } }
            }
        });

        return res.status(201).json({
            success: true,
            message: "Course added successfully.",
            data: course
        });
    } catch (error) {
        console.error("Create course error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to create course."
        });
    }
}

export async function updateCourse(req: Request, res: Response) {
    try {
        const id = String(req.params.id ?? "").trim();
        const existing = await prisma.course.findUnique({ where: { id } });
        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Course not found."
            });
        }

        const collegeIds = Array.isArray(req.body?.collegeIds)
            ? req.body.collegeIds.filter((cid: unknown): cid is string => typeof cid === "string" && cid.trim().length > 0)
            : null;

        const updated = await prisma.$transaction(async (tx) => {
            if (collegeIds !== null) {
                await tx.collegeCourse.deleteMany({ where: { courseId: id } });
                if (collegeIds.length > 0) {
                    await tx.collegeCourse.createMany({
                        data: collegeIds.map((collegeId: string) => ({ courseId: id, collegeId })),
                        skipDuplicates: true
                    });
                }
            }

            return tx.course.update({
                where: { id },
                data: {
                    name: cleanString(req.body?.name, 160) ?? existing.name,
                    code: cleanString(req.body?.code, 30),
                    stream: cleanString(req.body?.stream, 80) ?? existing.stream,
                    level: cleanString(req.body?.level, 20) ?? existing.level,
                    duration: cleanString(req.body?.duration, 60) ?? existing.duration,
                    eligibility: cleanString(req.body?.eligibility, 500),
                    feesRange: cleanString(req.body?.feesRange, 100),
                    description: cleanString(req.body?.description, 1500),
                    careerOptions: cleanString(req.body?.careerOptions, 800),
                    isActive: req.body?.isActive !== undefined ? Boolean(req.body.isActive) : existing.isActive
                },
                include: {
                    colleges: { include: { college: { select: { id: true, name: true, city: true } } } }
                }
            });
        });

        return res.status(200).json({
            success: true,
            message: "Course updated successfully.",
            data: updated
        });
    } catch (error) {
        console.error("Update course error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to update course."
        });
    }
}

export async function deleteCourse(req: Request, res: Response) {
    try {
        const id = String(req.params.id ?? "").trim();
        const existing = await prisma.course.findUnique({ where: { id } });
        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Course not found."
            });
        }

        await prisma.course.delete({ where: { id } });

        return res.status(200).json({
            success: true,
            message: "Course deleted successfully."
        });
    } catch (error) {
        console.error("Delete course error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to delete course."
        });
    }
}

// ==================== INQUIRIES ====================

export async function adminListInquiries(req: Request, res: Response) {
    try {
        const status = cleanString(req.query.status, 40);
        const search = cleanString(req.query.search, 100);

        const inquiries = await prisma.inquiry.findMany({
            where: {
                ...(status && INQUIRY_STATUSES.includes(status as (typeof INQUIRY_STATUSES)[number])
                    ? { status: status as (typeof INQUIRY_STATUSES)[number] }
                    : {}),
                ...(search
                    ? {
                        OR: [
                            { referenceCode: { contains: search, mode: "insensitive" } },
                            { preferredCollegeText: { contains: search, mode: "insensitive" } },
                            { preferredCourseText: { contains: search, mode: "insensitive" } },
                            { student: { username: { contains: search, mode: "insensitive" } } },
                            { student: { fullName: { contains: search, mode: "insensitive" } } },
                            { college: { name: { contains: search, mode: "insensitive" } } },
                            { course: { name: { contains: search, mode: "insensitive" } } }
                        ]
                    }
                    : {})
            },
            orderBy: { createdAt: "desc" },
            include: {
                student: {
                    select: {
                        id: true,
                        username: true,
                        fullName: true,
                        email: true,
                        studentProfile: {
                            select: { fullName: true, phone: true, email: true, city: true }
                        }
                    }
                },
                college: { select: { id: true, name: true, shortName: true, city: true } },
                course: { select: { id: true, name: true, stream: true } }
            }
        });

        return res.status(200).json({
            success: true,
            data: inquiries
        });
    } catch (error) {
        console.error("Admin list inquiries error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to load inquiries."
        });
    }
}

export async function adminUpdateInquiry(req: Request, res: Response) {
    try {
        const id = String(req.params.id ?? "").trim();
        const existing = await prisma.inquiry.findUnique({ where: { id } });
        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Inquiry not found."
            });
        }

        const status = cleanString(req.body?.status, 40);
        if (status && !INQUIRY_STATUSES.includes(status as (typeof INQUIRY_STATUSES)[number])) {
            return res.status(400).json({
                success: false,
                message: "Invalid inquiry status."
            });
        }

        const assignedCounselor = cleanString(req.body?.assignedCounselor, 120);
        const adminResponse = cleanString(req.body?.adminResponse, 2000);

        const updated = await prisma.inquiry.update({
            where: { id },
            data: {
                ...(status ? { status: status as (typeof INQUIRY_STATUSES)[number] } : {}),
                ...(req.body?.assignedCounselor !== undefined ? { assignedCounselor } : {}),
                ...(req.body?.adminResponse !== undefined
                    ? {
                        adminResponse,
                        respondedAt: adminResponse ? new Date() : null
                    }
                    : {})
            },
            include: {
                student: {
                    select: {
                        id: true,
                        username: true,
                        fullName: true,
                        studentProfile: { select: { fullName: true, phone: true, city: true } }
                    }
                },
                college: { select: { id: true, name: true, shortName: true } },
                course: { select: { id: true, name: true } }
            }
        });

        return res.status(200).json({
            success: true,
            message: "Inquiry updated successfully.",
            data: updated
        });
    } catch (error) {
        console.error("Admin update inquiry error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to update inquiry."
        });
    }
}

// ==================== COUNSELING ====================

export async function adminListCounseling(req: Request, res: Response) {
    try {
        const status = cleanString(req.query.status, 40);
        const sessions = await prisma.counselingSession.findMany({
            where:
                status && COUNSELING_STATUSES.includes(status as (typeof COUNSELING_STATUSES)[number])
                    ? { status: status as (typeof COUNSELING_STATUSES)[number] }
                    : undefined,
            orderBy: { createdAt: "desc" },
            include: {
                student: {
                    select: {
                        id: true,
                        username: true,
                        fullName: true,
                        email: true,
                        studentProfile: {
                            select: { fullName: true, phone: true, city: true, email: true }
                        }
                    }
                }
            }
        });

        return res.status(200).json({
            success: true,
            data: sessions
        });
    } catch (error) {
        console.error("Admin list counseling error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to load counseling requests."
        });
    }
}

export async function adminUpdateCounseling(req: Request, res: Response) {
    try {
        const id = String(req.params.id ?? "").trim();
        const existing = await prisma.counselingSession.findUnique({ where: { id } });
        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Counseling session not found."
            });
        }

        const status = cleanString(req.body?.status, 40);
        if (status && !COUNSELING_STATUSES.includes(status as (typeof COUNSELING_STATUSES)[number])) {
            return res.status(400).json({
                success: false,
                message: "Invalid counseling status."
            });
        }

        const scheduledAt = req.body?.scheduledAt !== undefined ? parseOptionalDate(req.body.scheduledAt) : existing.scheduledAt;

        const updated = await prisma.counselingSession.update({
            where: { id },
            data: {
                ...(status ? { status: status as (typeof COUNSELING_STATUSES)[number] } : {}),
                ...(req.body?.counselorName !== undefined
                    ? { counselorName: cleanString(req.body.counselorName, 120) }
                    : {}),
                ...(req.body?.meetingLink !== undefined
                    ? { meetingLink: cleanString(req.body.meetingLink, 300) }
                    : {}),
                ...(req.body?.location !== undefined
                    ? { location: cleanString(req.body.location, 200) }
                    : {}),
                ...(req.body?.adminNotes !== undefined
                    ? { adminNotes: cleanString(req.body.adminNotes, 1500) }
                    : {}),
                ...(req.body?.scheduledAt !== undefined ? { scheduledAt } : {})
            },
            include: {
                student: {
                    select: {
                        id: true,
                        username: true,
                        fullName: true,
                        studentProfile: { select: { fullName: true, phone: true } }
                    }
                }
            }
        });

        return res.status(200).json({
            success: true,
            message: "Counseling session updated successfully.",
            data: updated
        });
    } catch (error) {
        console.error("Admin update counseling error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to update counseling session."
        });
    }
}
