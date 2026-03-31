import path from "path";
import fs from "fs";
import Job from "../models/Job.js";
import Report from "../models/Report.js";
import { apiResponse } from "../utils/apiResponse.js";
import { createJobReportPdf } from "../services/pdfService.js";
import { estimateCutTime } from "../services/simulationService.js";
import { reportsDir, uploadsDir } from "../utils/pathConfig.js";

const getToolpathLength = (toolpath = []) => {
  if (!Array.isArray(toolpath) || toolpath.length < 2) {
    return 0;
  }

  let distance = 0;
  for (let i = 1; i < toolpath.length; i += 1) {
    const dx = toolpath[i].x - toolpath[i - 1].x;
    const dy = toolpath[i].y - toolpath[i - 1].y;
    distance += Math.sqrt(dx * dx + dy * dy);
  }

  return Number(distance.toFixed(2));
};

const getBoundingBox = (toolpath = []) => {
  if (!Array.isArray(toolpath) || toolpath.length === 0) {
    return null;
  }

  const xs = toolpath.map((p) => p.x);
  const ys = toolpath.map((p) => p.y);

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  return {
    minX: Number(minX.toFixed(2)),
    maxX: Number(maxX.toFixed(2)),
    minY: Number(minY.toFixed(2)),
    maxY: Number(maxY.toFixed(2)),
    width: Number((maxX - minX).toFixed(2)),
    height: Number((maxY - minY).toFixed(2))
  };
};

export const generateReport = async (req, res, next) => {
  try {
    const { jobId } = req.body;
    const job = await Job.findById(jobId);

    if (!job) {
      return apiResponse(res, 404, null, "Job not found");
    }

    const reportName = `report_${job._id}_${Date.now()}.pdf`;
    const reportPath = path.join(reportsDir, reportName);

    let gcodeLines = [];
    if (job.gcodeFile) {
      const gcodeName = path.basename(job.gcodeFile);
      const gcodePath = path.join(uploadsDir, gcodeName);
      if (fs.existsSync(gcodePath)) {
        const gcodeContent = fs.readFileSync(gcodePath, "utf-8");
        gcodeLines = gcodeContent
          .split("\n")
          .map((line) => line.trim())
          .filter((line) => line.length > 0);
      }
    }

    const toolpathLengthMm = getToolpathLength(job.toolpath);
    const bbox = getBoundingBox(job.toolpath);

    await createJobReportPdf({
      reportPath,
      job,
      summary: {
        estimatedTimeSeconds: estimateCutTime(job.toolpath, job.speed),
        points: job.toolpath.length,
        toolpathLengthMm,
        bbox,
        gcodeLineCount: gcodeLines.length,
        gcodePreviewLines: gcodeLines.slice(0, 20),
        executionMode: job.status === "completed" ? "machine/simulation job executed" : "prepared"
      }
    });

    const report = await Report.create({
      jobId: job._id,
      reportFile: `/reports/${reportName}`
    });

    return apiResponse(res, 201, report, "Report generated");
  } catch (error) {
    return next(error);
  }
};

export const getReports = async (req, res, next) => {
  try {
    const reports = await Report.find().populate("jobId").sort({ createdAt: -1 });
    return apiResponse(res, 200, reports, "Reports fetched");
  } catch (error) {
    return next(error);
  }
};
