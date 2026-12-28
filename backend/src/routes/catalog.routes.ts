import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import {
    getCatalogMeta,
    getCollegeById,
    listColleges,
    listCourses
} from "../controllers/catalog.controller.js";

const router = Router();

router.use(authenticate);

router.get("/meta", getCatalogMeta);
router.get("/colleges", listColleges);
router.get("/colleges/:id", getCollegeById);
router.get("/courses", listCourses);

export default router;
