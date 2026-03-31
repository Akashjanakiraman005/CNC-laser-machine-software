import fs from "fs";
import path from "path";
import Job from "../models/Job.js";
import { apiResponse } from "../utils/apiResponse.js";
import { generateGcode } from "../services/gcodeService.js";
import { buildSimulationFrames, estimateCutTime } from "../services/simulationService.js";
import { uploadsDir } from "../utils/pathConfig.js";

const JOB_HISTORY_LIMIT = 10;

const pruneOldJobs = async () => {
  const jobsToRemove = await Job.find().sort({ createdAt: -1 }).skip(JOB_HISTORY_LIMIT);

  if (!jobsToRemove.length) {
    return;
  }

  const idsToRemove = jobsToRemove.map((job) => job._id);

  jobsToRemove.forEach((job) => {
    if (!job.gcodeFile) {
      return;
    }

    const gcodeName = path.basename(job.gcodeFile);
    const gcodePath = path.join(uploadsDir, gcodeName);

    if (fs.existsSync(gcodePath)) {
      fs.unlinkSync(gcodePath);
    }
  });

  await Job.deleteMany({ _id: { $in: idsToRemove } });
};

export const createJob = async (req, res, next) => {
  try {
    const { fileName, material, laserPower, speed, status, toolpath, createdBy } = req.body;

    if (!fileName || !material || typeof laserPower !== "number" || typeof speed !== "number") {
      return apiResponse(res, 400, null, "fileName, material, laserPower, and speed are required");
    }

    const job = await Job.create({
      fileName,
      material,
      laserPower,
      speed,
      status: status || "queued",
      toolpath: toolpath || [],
      createdBy
    });

    const gcode = generateGcode({ toolpath: job.toolpath, laserPower, speed });
    const gcodeName = `${job._id}.gcode`;
    const gcodePath = path.join(uploadsDir, gcodeName);
    fs.writeFileSync(gcodePath, gcode, "utf-8");

    job.gcodeFile = `/uploads/${gcodeName}`;
    await job.save();

    await pruneOldJobs();

    const simulationFrames = buildSimulationFrames(job.toolpath);
    const estimatedTimeSeconds = estimateCutTime(job.toolpath, speed);

    return apiResponse(
      res,
      201,
      { job, gcode, simulationFrames, estimatedTimeSeconds },
      "Job created"
    );
  } catch (error) {
    return next(error);
  }
};

export const getJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 }).limit(JOB_HISTORY_LIMIT);
    return apiResponse(res, 200, jobs, "Jobs fetched");
  } catch (error) {
    return next(error);
  }
};

export const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return apiResponse(res, 404, null, "Job not found");
    }

    return apiResponse(res, 200, job, "Job fetched");
  } catch (error) {
    return next(error);
  }
};

export const getJobGcode = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return apiResponse(res, 404, null, "Job not found");
    }

    if (!job.gcodeFile) {
      return apiResponse(res, 404, null, "No G-code file for this job");
    }

    const gcodeName = path.basename(job.gcodeFile);
    const absolutePath = path.join(uploadsDir, gcodeName);

    if (!fs.existsSync(absolutePath)) {
      return apiResponse(res, 404, null, "G-code file not found on server");
    }

    const gcode = fs.readFileSync(absolutePath, "utf-8");
    return apiResponse(
      res,
      200,
      {
        jobId: job._id,
        file: job.gcodeFile,
        gcode
      },
      "G-code fetched"
    );
  } catch (error) {
    return next(error);
  }
};
