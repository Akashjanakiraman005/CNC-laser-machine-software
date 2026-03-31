import { Router } from "express";
import { createJob, getJobById, getJobGcode, getJobs } from "../controllers/jobController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = Router();
router.use(authMiddleware);

router.post("/create", createJob);
router.get("/", getJobs);
router.get("/:id/gcode", getJobGcode);
router.get("/:id", getJobById);

export default router;
