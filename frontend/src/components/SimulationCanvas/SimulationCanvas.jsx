import { useEffect, useRef, useState } from "react";
import "./SimulationCanvas.css";

const SimulationCanvas = ({ toolpath = [], speed = 30, isRunning = true, onProgress }) => {
  const canvasRef = useRef(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    setStep(0);
  }, [toolpath]);

  useEffect(() => {
    if (!isRunning || !toolpath.length) {
      return;
    }

    const interval = setInterval(() => {
      setStep((prev) => {
        const next = Math.min(prev + 1, toolpath.length - 1);
        if (onProgress) {
          onProgress(Math.round(((next + 1) / toolpath.length) * 100));
        }
        return next;
      });
    }, speed);

    return () => clearInterval(interval);
  }, [toolpath, speed, isRunning, onProgress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !toolpath.length) {
      return;
    }

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#d1d5db";
    ctx.lineWidth = 2;
    ctx.beginPath();

    for (let i = 0; i <= step; i += 1) {
      const p = toolpath[i];
      const x = p.x + 20;
      const y = p.y + 20;
      if (!p.laserOn) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();

    const head = toolpath[step];
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(head.x + 20, head.y + 20, 5, 0, Math.PI * 2);
    ctx.fill();
  }, [toolpath, step]);

  return (
    <div className="simulation-canvas panel">
      <h3>Cutting Simulation</h3>
      <canvas ref={canvasRef} width={720} height={360} />
    </div>
  );
};

export default SimulationCanvas;
