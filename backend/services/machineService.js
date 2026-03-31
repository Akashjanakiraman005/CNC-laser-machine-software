import { SerialPort } from "serialport";

const state = {
  connected: false,
  portName: null,
  port: null,
  mode: "simulation",
  isRunning: false,
  isPaused: false,
  currentJobId: null,
  progress: 0,
  lastLine: "",
  lastMessage: "Idle"
};

let execution = {
  timer: null,
  busy: false,
  lines: [],
  index: 0,
  jobId: null,
  onProgress: null,
  onComplete: null,
  onError: null
};

export const connectMachine = async (portName, baudRate = 115200) => {
  if (!portName) {
    throw new Error("COM port is required");
  }

  try {
    const port = new SerialPort({ path: portName, baudRate, autoOpen: true });
    state.connected = true;
    state.portName = portName;
    state.port = port;
    state.mode = "machine";
    state.lastMessage = `Connected to ${portName}`;

    return { connected: true, port: portName, mode: "machine" };
  } catch (error) {
    state.connected = false;
    state.portName = null;
    state.port = null;
    state.mode = "simulation";
    state.lastMessage = "Hardware connection unavailable. Simulation mode enabled.";

    return {
      connected: false,
      port: portName,
      mode: "simulation",
      message: "Machine connection fallback mode enabled"
    };
  }
};

export const sendMachineCommand = async (line) => {
  if (!line) {
    throw new Error("G-code line is required");
  }

  if (!state.connected || !state.port) {
    state.lastLine = line;
    state.lastMessage = "Line processed in simulation mode";
    return {
      sent: false,
      message: "Machine not connected. Line processed in simulation mode.",
      line
    };
  }

  return new Promise((resolve, reject) => {
    state.port.write(`${line}\n`, (error) => {
      if (error) {
        return reject(error);
      }

      state.lastLine = line;
      state.lastMessage = "Line sent to machine";

      resolve({ sent: true, line, port: state.portName });
      return null;
    });
  });
};

const resetExecution = () => {
  if (execution.timer) {
    clearInterval(execution.timer);
  }

  execution = {
    timer: null,
    busy: false,
    lines: [],
    index: 0,
    jobId: null,
    onProgress: null,
    onComplete: null,
    onError: null
  };
};

export const startMachineJob = ({ jobId, gcodeLines = [], stepMs = 80, onProgress, onComplete, onError }) => {
  if (state.isRunning) {
    throw new Error("A machine job is already running");
  }

  if (!jobId) {
    throw new Error("jobId is required");
  }

  if (!Array.isArray(gcodeLines) || gcodeLines.length === 0) {
    throw new Error("gcodeLines are required");
  }

  execution.lines = gcodeLines;
  execution.index = 0;
  execution.jobId = jobId;
  execution.onProgress = onProgress;
  execution.onComplete = onComplete;
  execution.onError = onError;

  state.isRunning = true;
  state.isPaused = false;
  state.currentJobId = jobId;
  state.progress = 0;
  state.lastMessage = state.connected ? "Streaming to machine" : "Running in simulation mode";

  const total = execution.lines.length;

  execution.timer = setInterval(async () => {
    if (!state.isRunning || state.isPaused || execution.busy) {
      return;
    }

    if (execution.index >= total) {
      state.progress = 100;
      state.isRunning = false;
      state.isPaused = false;
      state.lastMessage = "Job completed";

      const complete = execution.onComplete;
      resetExecution();
      if (complete) {
        await complete();
      }
      return;
    }

    execution.busy = true;
    const line = execution.lines[execution.index];

    try {
      if (line.trim()) {
        await sendMachineCommand(line);
      }

      execution.index += 1;
      state.progress = Math.round((execution.index / total) * 100);

      if (execution.onProgress) {
        await execution.onProgress({
          progress: state.progress,
          index: execution.index,
          total,
          line
        });
      }
    } catch (error) {
      state.isRunning = false;
      state.isPaused = false;
      state.lastMessage = `Job failed: ${error.message}`;

      const fail = execution.onError;
      resetExecution();
      if (fail) {
        await fail(error);
      }
    } finally {
      execution.busy = false;
    }
  }, stepMs);

  return {
    started: true,
    mode: state.connected ? "machine" : "simulation",
    currentJobId: state.currentJobId
  };
};

export const pauseMachineJob = () => {
  if (!state.isRunning) {
    throw new Error("No running job to pause");
  }

  state.isPaused = true;
  state.lastMessage = "Job paused";
  return { paused: true, currentJobId: state.currentJobId };
};

export const resumeMachineJob = () => {
  if (!state.isRunning) {
    throw new Error("No running job to resume");
  }

  state.isPaused = false;
  state.lastMessage = "Job resumed";
  return { resumed: true, currentJobId: state.currentJobId };
};

export const stopMachineJob = () => {
  const wasRunning = state.isRunning;

  state.isRunning = false;
  state.isPaused = false;
  state.progress = 0;
  state.lastMessage = "Job stopped";

  const stoppedJobId = state.currentJobId;
  state.currentJobId = null;
  resetExecution();

  return { stopped: wasRunning, jobId: stoppedJobId };
};

export const getMachineState = () => ({ ...state, port: undefined });
