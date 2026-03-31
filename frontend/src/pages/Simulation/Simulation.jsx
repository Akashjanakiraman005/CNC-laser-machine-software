import { useMemo, useState } from "react";
import Layout from "../../components/Layout/Layout";
import SimulationCanvas from "../../components/SimulationCanvas/SimulationCanvas";
import ControlPanel from "../../components/ControlPanel/ControlPanel";
import ProgressBar from "../../components/ProgressBar/ProgressBar";
import "./Simulation.css";

const Simulation = () => {
  const toolpath = useMemo(() => JSON.parse(localStorage.getItem("toolpath") || "[]"), []);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [consoleLog, setConsoleLog] = useState(["Simulation loaded"]);

  const currentIndex = Math.min(Math.floor((progress / 100) * Math.max(toolpath.length - 1, 0)), Math.max(toolpath.length - 1, 0));
  const currentPoint = toolpath[currentIndex] || { x: 0, y: 0, laserOn: false };

  const addLog = (entry) => {
    setConsoleLog((prev) => [entry, ...prev].slice(0, 6));
  };

  return (
    <Layout title="Simulation">
      <section className="simulation-layout">
        <div className="simulation-main">
          <SimulationCanvas toolpath={toolpath} isRunning={running} onProgress={setProgress} />
          <ProgressBar value={progress} />
          <ControlPanel
            onStart={() => {
              setRunning(true);
              addLog("Simulation started");
            }}
            onPause={() => {
              setRunning(false);
              addLog("Simulation paused");
            }}
            onStop={() => {
              setRunning(false);
              setProgress(0);
              addLog("Simulation stopped");
            }}
            onEmergencyStop={() => {
              setRunning(false);
              setProgress(0);
              addLog("Emergency stop activated");
            }}
          />
        </div>

        <aside className="panel simulation-side">
          <h3>Machine Coordinates</h3>
          <div className="sim-metric-row">
            <span>X</span>
            <strong>{Number(currentPoint.x || 0).toFixed(2)}</strong>
          </div>
          <div className="sim-metric-row">
            <span>Y</span>
            <strong>{Number(currentPoint.y || 0).toFixed(2)}</strong>
          </div>
          <div className="sim-metric-row">
            <span>Laser</span>
            <strong>{currentPoint.laserOn ? "ON" : "OFF"}</strong>
          </div>

          <h3>Runtime Indicators</h3>
          <div className="sim-indicators">
            <div>
              <p>Speed</p>
              <strong>1200 mm/min</strong>
            </div>
            <div>
              <p>Laser Power</p>
              <strong>55%</strong>
            </div>
          </div>

          <h3>Console Log</h3>
          <div className="sim-console">
            {consoleLog.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </aside>
      </section>
    </Layout>
  );
};

export default Simulation;
