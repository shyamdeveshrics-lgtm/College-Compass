import { Router } from "express";
import { authenticate, requireRole } from "../middleware/auth.middleware.js";
import {
    adminListColleges,
    adminListCounseling,
    adminListCourses,
    adminListInquiries,
    adminUpdateCounseling,
    adminUpdateInquiry,
    createCollege,
    createCourse,
    createStudent,
    deleteCollege,
    deleteCourse,
    getAdminDashboard,
    listStudents,
    toggleStudentStatus,
    updateCollege,
    updateCourse,
    updateStudent
} from "../controllers/admin.controller.js";

const router = Router();

router.use(authenticate, requireRole("ADMIN"));

router.get("/dashboard", getAdminDashboard);

// Students
router.get("/students", listStudents);
router.post("/students", createStudent);
router.put("/students/:id", updateStudent);
router.patch("/students/:id/status", toggleStudentStatus);

// Colleges
router.get("/colleges", adminListColleges);
router.post("/colleges", createCollege);
router.put("/colleges/:id", updateCollege);
router.delete("/colleges/:id", deleteCollege);

// Courses
router.get("/courses", adminListCourses);
router.post("/courses", createCourse);
router.put("/courses/:id", updateCourse);
router.delete("/courses/:id", deleteCourse);

// Inquiries
router.get("/inquiries", adminListInquiries);
router.patch("/inquiries/:id", adminUpdateInquiry);

// Counseling
router.get("/counseling", adminListCounseling);
router.patch("/counseling/:id", adminUpdateCounseling);

export default router;
