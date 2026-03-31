export const formatGcode = (gcode = "") => {
  return gcode
    .split("\n")
    .map((line, index) => `${String(index + 1).padStart(3, "0")} | ${line}`)
    .join("\n");
};
