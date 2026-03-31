import fs from "fs";

const pathRegex = /<path[^>]*d=["']([^"']+)["'][^>]*>/gi;

export const parseSvgPaths = (svgContent) => {
  const paths = [];
  let match;

  while ((match = pathRegex.exec(svgContent)) !== null) {
    paths.push(match[1]);
  }

  return paths;
};

export const loadSvgFromFile = (filePath) => {
  return fs.readFileSync(filePath, "utf-8");
};
