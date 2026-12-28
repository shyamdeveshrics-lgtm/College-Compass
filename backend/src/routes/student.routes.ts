import { Router } from "express";
import { authenticate, requireRole } from "../middleware/auth.middleware.js";
import {
    createStudentCounseling,
    createStudentInquiry,
    getStudentDashboard,
    getStudentProfile,
    listStudentCounseling,
    listStudentInquiries,
    updateStudentProfile
} from "../controllers/student.controller.js";

const router = Router();

router.use(authenticate, requireRole("STUDENT"));

router.get("/dashboard", getStudentDashboard);
router.get("/profile", getStudentProfile);
router.put("/profile", updateStudentProfile);
router.get("/inquiries", listStudentInquiries);
router.post("/inquiries", createStudentInquiry);
router.get("/counseling", listStudentCounseling);
router.post("/counseling", createStudentCounseling);

export default router;
