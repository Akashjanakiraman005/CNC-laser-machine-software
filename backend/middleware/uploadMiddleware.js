import multer from "multer";
import path from "path";
import { uploadsDir } from "../utils/pathConfig.js";

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const basename = path.basename(file.originalname, ext).replace(/\s+/g, "_");
    cb(null, `${Date.now()}_${basename}${ext}`);
  }
});

const svgOnly = (req, file, cb) => {
  const isSvg = file.mimetype === "image/svg+xml" || file.originalname.endsWith(".svg");
  cb(isSvg ? null : new Error("Only SVG files are allowed"), isSvg);
};

export const uploadMiddleware = multer({
  storage,
  fileFilter: svgOnly,
  limits: { fileSize: 10 * 1024 * 1024 }
});
