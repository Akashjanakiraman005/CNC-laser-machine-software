import api from "./api";

export const uploadSvg = async (file) => {
  const formData = new FormData();
  formData.append("design", file);
  const response = await api.post("/files/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return response.data;
};

export const createJob = async (payload) => {
  const response = await api.post("/jobs/create", payload);
  return response.data;
};

export const getJobs = async () => {
  const response = await api.get("/jobs");
  return response.data;
};

export const getJobGcode = async (id) => {
  const response = await api.get(`/jobs/${id}/gcode`);
  return response.data;
};

export const getUploadedFiles = async () => {
  const response = await api.get("/files");
  return response.data;
};

export const getJobById = async (id) => {
  const response = await api.get(`/jobs/${id}`);
  return response.data;
};

export const getAnalytics = async () => {
  const response = await api.get("/analytics");
  return response.data;
};

export const getReports = async () => {
  const response = await api.get("/reports");
  return response.data;
};

export const generateReport = async (jobId) => {
  const response = await api.post("/reports/generate", { jobId });
  return response.data;
};

export const connectMachine = async (port) => {
  const response = await api.post("/machine/connect", { port });
  return response.data;
};

export const sendMachineLine = async (line) => {
  const response = await api.post("/machine/send", { line });
  return response.data;
};

export const getMachineStatus = async () => {
  const response = await api.get("/machine/status");
  return response.data;
};

export const startMachineJob = async (jobId, stepMs = 80) => {
  const response = await api.post("/machine/start-job", { jobId, stepMs });
  return response.data;
};

export const pauseMachineJob = async (jobId) => {
  const response = await api.post("/machine/pause-job", { jobId });
  return response.data;
};

export const resumeMachineJob = async (jobId) => {
  const response = await api.post("/machine/resume-job", { jobId });
  return response.data;
};

export const stopMachineJob = async (jobId) => {
  const response = await api.post("/machine/stop-job", { jobId });
  return response.data;
};
