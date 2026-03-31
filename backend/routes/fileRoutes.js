import { Router } from "express";
import { listUploadedFiles, uploadSvgFile } from "../controllers/fileController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { uploadMiddleware } from "../middleware/uploadMiddleware.js";

const router = Router();
router.use(authMiddleware);

router.post("/upload", uploadMiddleware.single("design"), uploadSvgFile);
router.get("/", listUploadedFiles);

export default router;
