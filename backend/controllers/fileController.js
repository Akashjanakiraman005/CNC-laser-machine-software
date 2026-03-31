import fs from "fs";
import Job from "../models/Job.js";
import { apiResponse } from "../utils/apiResponse.js";
import { loadSvgFromFile, parseSvgPaths } from "../services/svgService.js";
import { buildToolpathFromPaths, optimizeToolpath } from "../services/toolpathService.js";
import { uploadsDir } from "../utils/pathConfig.js";

export const uploadSvgFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return apiResponse(res, 400, null, "No SVG file uploaded");
    }

    const svgContent = loadSvgFromFile(req.file.path);
    const rawPaths = parseSvgPaths(svgContent);
    const toolpath = optimizeToolpath(buildToolpathFromPaths(rawPaths));

    return apiResponse(
      res,
      201,
      {
        file: req.file.filename,
        filePath: `/uploads/${req.file.filename}`,
        rawPaths: rawPaths.length,
        toolpathPoints: toolpath.length,
        toolpath
      },
      "SVG uploaded and toolpath generated"
    );
  } catch (error) {
    return next(error);
  }
};

export const listUploadedFiles = async (req, res, next) => {
  try {
    const files = fs.readdirSync(uploadsDir).filter((file) => file.endsWith(".svg"));
    const recentJobs = await Job.find().sort({ createdAt: -1 }).limit(20);

    return apiResponse(res, 200, { files, recentJobs }, "Files fetched");
  } catch (error) {
    return next(error);
  }
};
