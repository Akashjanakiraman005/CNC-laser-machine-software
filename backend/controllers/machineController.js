import { apiResponse } from "../utils/apiResponse.js";
import fs from "fs";
import path from "path";
import Job from "../models/Job.js";
import {
  connectMachine,
  getMachineState,
  pauseMachineJob,
  resumeMachineJob,
  sendMachineCommand,
  startMachineJob,
  stopMachineJob
} from "../services/machineService.js";
import { uploadsDir } from "../utils/pathConfig.js";

export const connect = async (req, res, next) => {
  try {
    const { port, baudRate } = req.body;
    const result = await connectMachine(port, baudRate);
    return apiResponse(res, 200, result, "Machine connection updated");
  } catch (error) {
    return next(error);
  }
};

export const send = async (req, res, next) => {
  try {
    const { line } = req.body;
    const result = await sendMachineCommand(line);
    return apiResponse(res, 200, result, "Machine command processed");
  } catch (error) {
    return next(error);
  }
};

export const status = async (req, res, next) => {
  try {
    return apiResponse(res, 200, getMachineState(), "Machine status");
  } catch (error) {
    return next(error);
  }
};

export const startJob = async (req, res, next) => {
  try {
    const { jobId, stepMs } = req.body;
    if (!jobId) {
      return apiResponse(res, 400, null, "jobId is required");
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return apiResponse(res, 404, null, "Job not found");
    }

    if (!job.gcodeFile) {
      return apiResponse(res, 400, null, "Job has no G-code file");
    }

    const gcodeName = path.basename(job.gcodeFile);
    const gcodePath = path.join(uploadsDir, gcodeName);
    if (!fs.existsSync(gcodePath)) {
      return apiResponse(res, 404, null, "G-code file not found on server");
    }

    const gcode = fs.readFileSync(gcodePath, "utf-8");
    const lines = gcode
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && !line.startsWith(";"));

    job.status = "running";
    job.progress = 0;
    await job.save();

    const result = startMachineJob({
      jobId,
      gcodeLines: lines,
      stepMs: typeof stepMs === "number" ? stepMs : 80,
      onProgress: async ({ progress }) => {
        await Job.findByIdAndUpdate(jobId, { progress, status: "running" });
      },
      onComplete: async () => {
        await Job.findByIdAndUpdate(jobId, { progress: 100, status: "completed" });
      },
      onError: async () => {
        await Job.findByIdAndUpdate(jobId, { status: "failed" });
      }
    });

    return apiResponse(res, 200, result, "Job started");
  } catch (error) {
    return next(error);
  }
};

export const pauseJob = async (req, res, next) => {
  try {
    const { jobId } = req.body;
    const result = pauseMachineJob();
    if (jobId) {
      await Job.findByIdAndUpdate(jobId, { status: "paused" });
    }
    return apiResponse(res, 200, result, "Job paused");
  } catch (error) {
    return next(error);
  }
};

export const resumeJob = async (req, res, next) => {
  try {
    const { jobId } = req.body;
    const result = resumeMachineJob();
    if (jobId) {
      await Job.findByIdAndUpdate(jobId, { status: "running" });
    }
    return apiResponse(res, 200, result, "Job resumed");
  } catch (error) {
    return next(error);
  }
};

export const stopJob = async (req, res, next) => {
  try {
    const { jobId } = req.body;
    const result = stopMachineJob();
    if (jobId) {
      await Job.findByIdAndUpdate(jobId, { status: "failed" });
    }
    return apiResponse(res, 200, result, "Job stopped");
  } catch (error) {
    return next(error);
  }
};
