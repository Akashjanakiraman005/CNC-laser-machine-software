import svgPathParser from "svg-path-parser";

const { makeAbsolute, parseSVG } = svgPathParser;

const CURVE_SEGMENTS = 20;

const almostEqual = (a, b, epsilon = 1e-6) => Math.abs(a - b) < epsilon;

const lerp = (a, b, t) => a + (b - a) * t;

const interpolateQuadratic = (p0, p1, p2, segments = CURVE_SEGMENTS) => {
  const points = [];

  for (let i = 1; i <= segments; i += 1) {
    const t = i / segments;
    const oneMinusT = 1 - t;
    const x = oneMinusT * oneMinusT * p0.x + 2 * oneMinusT * t * p1.x + t * t * p2.x;
    const y = oneMinusT * oneMinusT * p0.y + 2 * oneMinusT * t * p1.y + t * t * p2.y;
    points.push({ x, y, laserOn: true });
  }

  return points;
};

const interpolateCubic = (p0, p1, p2, p3, segments = CURVE_SEGMENTS) => {
  const points = [];

  for (let i = 1; i <= segments; i += 1) {
    const t = i / segments;
    const q0 = { x: lerp(p0.x, p1.x, t), y: lerp(p0.y, p1.y, t) };
    const q1 = { x: lerp(p1.x, p2.x, t), y: lerp(p1.y, p2.y, t) };
    const q2 = { x: lerp(p2.x, p3.x, t), y: lerp(p2.y, p3.y, t) };
    const r0 = { x: lerp(q0.x, q1.x, t), y: lerp(q0.y, q1.y, t) };
    const r1 = { x: lerp(q1.x, q2.x, t), y: lerp(q1.y, q2.y, t) };
    const point = { x: lerp(r0.x, r1.x, t), y: lerp(r0.y, r1.y, t), laserOn: true };
    points.push(point);
  }

  return points;
};

export const buildToolpathFromPaths = (pathCommands) => {
  const toolpath = [];

  pathCommands.forEach((pathDef) => {
    const commands = makeAbsolute(parseSVG(pathDef));
    let currentPoint = null;
    let subpathStart = null;

    commands.forEach((command) => {
      const code = command.code?.toUpperCase();

      if (code === "M" && typeof command.x === "number" && typeof command.y === "number") {
        const movePoint = { x: command.x, y: command.y, laserOn: false };
        toolpath.push(movePoint);
        currentPoint = { x: command.x, y: command.y };
        subpathStart = { x: command.x, y: command.y };
        return;
      }

      if (!currentPoint) {
        return;
      }

      if (code === "L" || code === "H" || code === "V" || code === "S" || code === "T" || code === "A") {
        if (typeof command.x === "number" && typeof command.y === "number") {
          toolpath.push({ x: command.x, y: command.y, laserOn: true });
          currentPoint = { x: command.x, y: command.y };
        }
        return;
      }

      if (code === "Q") {
        if (
          typeof command.x1 === "number" &&
          typeof command.y1 === "number" &&
          typeof command.x === "number" &&
          typeof command.y === "number"
        ) {
          const curvePoints = interpolateQuadratic(
            currentPoint,
            { x: command.x1, y: command.y1 },
            { x: command.x, y: command.y }
          );
          toolpath.push(...curvePoints);
          currentPoint = { x: command.x, y: command.y };
        }
        return;
      }

      if (code === "C") {
        if (
          typeof command.x1 === "number" &&
          typeof command.y1 === "number" &&
          typeof command.x2 === "number" &&
          typeof command.y2 === "number" &&
          typeof command.x === "number" &&
          typeof command.y === "number"
        ) {
          const curvePoints = interpolateCubic(
            currentPoint,
            { x: command.x1, y: command.y1 },
            { x: command.x2, y: command.y2 },
            { x: command.x, y: command.y }
          );
          toolpath.push(...curvePoints);
          currentPoint = { x: command.x, y: command.y };
        }
        return;
      }

      if (code === "Z") {
        if (
          subpathStart &&
          (!almostEqual(currentPoint.x, subpathStart.x) || !almostEqual(currentPoint.y, subpathStart.y))
        ) {
          toolpath.push({ x: subpathStart.x, y: subpathStart.y, laserOn: true });
          currentPoint = { x: subpathStart.x, y: subpathStart.y };
        }
        return;
      }

      if (typeof command.x === "number" && typeof command.y === "number") {
        toolpath.push({ x: command.x, y: command.y, laserOn: true });
        currentPoint = { x: command.x, y: command.y };
      }
    });
  });

  return toolpath;
};

export const optimizeToolpath = (toolpath) => {
  return toolpath.filter((point, idx) => {
    if (idx === 0) {
      return true;
    }

    const prev = toolpath[idx - 1];
    return prev.x !== point.x || prev.y !== point.y || prev.laserOn !== point.laserOn;
  });
};
