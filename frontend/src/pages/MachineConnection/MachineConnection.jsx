import { useEffect, useState } from "react";
import Layout from "../../components/Layout/Layout";
import {
  connectMachine,
  getJobs,
  getMachineStatus,
  pauseMachineJob,
  resumeMachineJob,
  sendMachineLine,
  startMachineJob,
  stopMachineJob
} from "../../services/cncService";
import "./MachineConnection.css";

const MachineConnection = () => {
  const [port, setPort] = useState("COM3");
  const [line, setLine] = useState("G1 X10 Y10 F1200");
  const [message, setMessage] = useState("");
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [machine, setMachine] = useState(null);

  const loadMachineStatus = async () => {
    const response = await getMachineStatus();
    setMachine(response.data);
  };

  const loadJobs = async () => {
    const response = await getJobs();
    const list = response.data || [];
    setJobs(list);
    if (!selectedJobId && list.length > 0) {
      setSelectedJobId(list[0]._id);
    }
  };

  useEffect(() => {
    loadMachineStatus();
    loadJobs();
    const timer = setInterval(loadMachineStatus, 1000);
    return () => clearInterval(timer);
  }, []);

  const connect = async () => {
    const response = await connectMachine(port);
    setMessage(response.message || "Connection request sent");
    loadMachineStatus();
  };

  const send = async () => {
    const response = await sendMachineLine(line);
    setMessage(response.message || "Line processed");
    loadMachineStatus();
  };

  const start = async () => {
    if (!selectedJobId) {
      setMessage("Select a job first");
      return;
    }

    const response = await startMachineJob(selectedJobId, 90);
    setMessage(response.message || "Job started");
    loadMachineStatus();
  };

  const pause = async () => {
    const response = await pauseMachineJob(selectedJobId || machine?.currentJobId);
    setMessage(response.message || "Job paused");
    loadMachineStatus();
  };

  const resume = async () => {
    const response = await resumeMachineJob(selectedJobId || machine?.currentJobId);
    setMessage(response.message || "Job resumed");
    loadMachineStatus();
  };

  const stop = async () => {
    const response = await stopMachineJob(selectedJobId || machine?.currentJobId);
    setMessage(response.message || "Job stopped");
    loadMachineStatus();
  };

  return (
    <Layout title="Machine Connection">
      <section className="machine-layout">
        <div className="panel machine-status-grid">
          <h3>Machine Status</h3>
          <div className="machine-stat"><span>Mode</span><strong>{machine?.mode || "simulation"}</strong></div>
          <div className="machine-stat"><span>Connected</span><strong>{machine?.connected ? "Yes" : "No"}</strong></div>
          <div className="machine-stat"><span>Running</span><strong>{machine?.isRunning ? "Yes" : "No"}</strong></div>
          <div className="machine-stat"><span>Paused</span><strong>{machine?.isPaused ? "Yes" : "No"}</strong></div>
          <div className="machine-stat"><span>Current Job</span><strong>{machine?.currentJobId || "None"}</strong></div>
          <div className="machine-stat"><span>Progress</span><strong>{machine?.progress ?? 0}%</strong></div>
        </div>

        <div className="panel machine-form">
          <h3>Connection & Control</h3>
          <label>COM Port</label>
          <input value={port} onChange={(e) => setPort(e.target.value)} />
          <button className="btn-primary" onClick={connect}>Connect Machine</button>

          <label>Job</label>
          <select value={selectedJobId} onChange={(e) => setSelectedJobId(e.target.value)}>
            <option value="">Select a job</option>
            {jobs.map((job) => (
              <option key={job._id} value={job._id}>
                {job.fileName} | {job.status}
              </option>
            ))}
          </select>

          <div className="machine-actions">
            <button className="btn-primary" onClick={start}>Start Job</button>
            <button className="btn-secondary" onClick={pause}>Pause Job</button>
            <button className="btn-secondary" onClick={resume}>Resume Job</button>
            <button className="btn-emergency" onClick={stop}>Stop Job</button>
          </div>

          <label>G-code Line</label>
          <input value={line} onChange={(e) => setLine(e.target.value)} />
          <button className="btn-secondary" onClick={send}>Send Line</button>

          {message && <p className="machine-msg">{message}</p>}
        </div>
      </section>
    </Layout>
  );
};

export default MachineConnection;
