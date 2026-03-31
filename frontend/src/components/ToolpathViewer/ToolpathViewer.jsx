import { useEffect, useRef } from "react";
import "./ToolpathViewer.css";

const ToolpathViewer = ({ toolpath = [] }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!toolpath.length) {
      return;
    }

    ctx.strokeStyle = "#e5e7eb";
    ctx.lineWidth = 2;
    ctx.beginPath();

    toolpath.forEach((point) => {
      const x = point.x + 20;
      const y = point.y + 20;
      if (!point.laserOn) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();
  }, [toolpath]);

  return (
    <div className="toolpath-viewer panel">
      <h3>Toolpath Preview</h3>
      <canvas ref={canvasRef} width={720} height={360} />
    </div>
  );
};

export default ToolpathViewer;
