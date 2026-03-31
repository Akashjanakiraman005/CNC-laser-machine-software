export const generateGcode = ({ toolpath = [], laserPower = 50, speed = 1200 }) => {
  const lines = [
    "; CNC Laser Cutting Software System",
    "G21 ; mm mode",
    "G90 ; absolute mode",
    "M5 ; laser off"
  ];

  if (toolpath.length > 0) {
    let laserEnabled = false;

    for (let i = 0; i < toolpath.length; i += 1) {
      const p = toolpath[i];
      if (typeof p.x !== "number" || typeof p.y !== "number") {
        continue;
      }

      if (p.laserOn) {
        if (!laserEnabled) {
          lines.push(`M3 S${laserPower}`);
          laserEnabled = true;
        }
        lines.push(`G1 X${p.x.toFixed(3)} Y${p.y.toFixed(3)} F${speed}`);
      } else {
        if (laserEnabled) {
          lines.push("M5");
          laserEnabled = false;
        }
        lines.push(`G0 X${p.x.toFixed(3)} Y${p.y.toFixed(3)}`);
      }
    }

    if (laserEnabled) {
      lines.push("M5");
    }
  }

  lines.push("G0 X0 Y0");
  lines.push("M2");

  return lines.join("\n");
};
