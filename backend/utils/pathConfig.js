import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const backendRoot = path.resolve(__dirname, "..");
export const uploadsDir = path.join(backendRoot, "uploads");
export const reportsDir = path.join(backendRoot, "reports");

export const ensureRuntimeDirs = () => {
  fs.mkdirSync(uploadsDir, { recursive: true });
  fs.mkdirSync(reportsDir, { recursive: true });
};
