import cors from "cors";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import authRoutes from "./routes/authRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import machineRoutes from "./routes/machineRoutes.js";
import { errorMiddleware } from "./middleware/errorMiddleware.js";
import { ensureRuntimeDirs, reportsDir, uploadsDir } from "./utils/pathConfig.js";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
ensureRuntimeDirs();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "*"
  })
);
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(uploadsDir));
app.use("/reports", express.static(reportsDir));

app.get("/api/health", (req, res) => {
  res.json({ message: "CNC Laser API running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/machine", machineRoutes);

app.use(errorMiddleware);

export default app;
