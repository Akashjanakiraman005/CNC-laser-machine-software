import { useEffect, useState } from "react";
import Layout from "../../components/Layout/Layout";
import ProgressBar from "../../components/ProgressBar/ProgressBar";
import ControlPanel from "../../components/ControlPanel/ControlPanel";
import {
  getJobById,
  getMachineStatus,
  pauseMachineJob,
  resumeMachineJob,
  stopMachineJob
} from "../../services/cncService";
import "./JobMonitor.css";

const JobMonitor = () => {
  const [progress, setProgress] = useState(0);
  const [machine, setMachine] = useState(null);
  const [job, setJob] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const load = async () => {
      const statusResponse = await getMachineStatus();
      const machineData = statusResponse.data;
      setMachine(machineData);
      setProgress(machineData?.progress ?? 0);

      if (machineData?.currentJobId) {
        const jobResponse = await getJobById(machineData.currentJobId);
        setJob(jobResponse.data);
      } else {
        setJob(null);
      }
    };

    load();
    const timer = setInterval(load, 1000);

    return () => clearInterval(timer);
  }, []);

  const pause = async () => {
    if (!machine?.currentJobId) {
      setMessage("No running job");
      return;
    }
    const response = await pauseMachineJob(machine.currentJobId);
    setMessage(response.message || "Job paused");
  };

  const resume = async () => {
    if (!machine?.currentJobId) {
      setMessage("No running job");
      return;
    }
    const response = await resumeMachineJob(machine.currentJobId);
    setMessage(response.message || "Job resumed");
  };

  const stop = async () => {
    if (!machine?.currentJobId) {
      setMessage("No running job");
      return;
    }
    const response = await stopMachineJob(machine.currentJobId);
    setMessage(response.message || "Job stopped");
  };

  return (
    <Layout title="Job Monitor">
      <section className="job-monitor-grid">
        <div className="panel monitor-overview">
          <div className="monitor-row">
            <span>Current Job</span>
            <strong>{job?.fileName || "None"}</strong>
          </div>
          <div className="monitor-row">
            <span>Status</span>
            <span className={`status-badge ${job?.status === "failed" ? "error" : machine?.isRunning ? "success" : "warning"}`}>
              {job?.status || "idle"}
            </span>
          </div>
          <div className="monitor-row">
            <span>Machine Mode</span>
            <strong>{machine?.mode || "simulation"}</strong>
          </div>
          <div className="monitor-row">
            <span>Machine State</span>
            <strong>{machine?.isRunning ? (machine?.isPaused ? "paused" : "running") : "idle"}</strong>
          </div>
          {message && <p className="monitor-msg">{message}</p>}
        </div>

        <div className="monitor-controls">
          <ProgressBar value={progress} />
          <ControlPanel
            onStart={resume}
            onPause={pause}
            onStop={stop}
            onEmergencyStop={() => {
              stop();
            }}
          />
        </div>
      </section>
    </Layout>
  );
};

export default JobMonitor;
