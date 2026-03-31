import { Router } from "express";
import {
	connect,
	pauseJob,
	resumeJob,
	send,
	startJob,
	status,
	stopJob
} from "../controllers/machineController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = Router();
router.use(authMiddleware);

router.post("/connect", connect);
router.post("/send", send);
router.post("/start-job", startJob);
router.post("/pause-job", pauseJob);
router.post("/resume-job", resumeJob);
router.post("/stop-job", stopJob);
router.get("/status", status);

export default router;
