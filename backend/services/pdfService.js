import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";

export const createJobReportPdf = ({ reportPath, job, summary }) => {
  const reportDir = path.dirname(reportPath);
  fs.mkdirSync(reportDir, { recursive: true });

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(reportPath);

    doc.pipe(stream);
    doc.fontSize(20).text("CNC Laser Cutting Job Report", { align: "center" });
    doc.moveDown(0.5);
    doc.fontSize(10).fillColor("#666666").text(`Generated At: ${new Date().toLocaleString()}`, {
      align: "center"
    });
    doc.fillColor("#000000");
    doc.moveDown();

    doc.fontSize(13).text("Job Details", { underline: true });
    doc.moveDown(0.4);
    doc.fontSize(11).text(`Job ID: ${job._id}`);
    doc.text(`Design File: ${job.fileName}`);
    doc.text(`Material: ${job.material}`);
    doc.text(`Status: ${job.status}`);
    doc.text(`Progress: ${job.progress}%`);
    doc.text(`Laser Power: ${job.laserPower}`);
    doc.text(`Speed (feed): ${job.speed}`);
    doc.text(`Created At: ${new Date(job.createdAt).toLocaleString()}`);
    doc.text(`Last Updated: ${new Date(job.updatedAt).toLocaleString()}`);
    doc.moveDown();

    doc.fontSize(13).text("Production Summary", { underline: true });
    doc.moveDown(0.4);
    doc.fontSize(11).text(`Estimated Time (sec): ${summary.estimatedTimeSeconds}`);
    doc.text(`Toolpath Points: ${summary.points}`);
    doc.text(`Toolpath Length (mm): ${summary.toolpathLengthMm}`);
    doc.text(`G-code Lines: ${summary.gcodeLineCount}`);
    doc.text(`Execution Mode: ${summary.executionMode}`);

    if (summary.bbox) {
      doc.text(
        `Bounding Box (mm): X ${summary.bbox.minX} to ${summary.bbox.maxX}, Y ${summary.bbox.minY} to ${summary.bbox.maxY}`
      );
      doc.text(`Work Area (mm): ${summary.bbox.width} x ${summary.bbox.height}`);
    }

    doc.moveDown();
    doc.fontSize(13).text("G-code Preview", { underline: true });
    doc.moveDown(0.4);
    doc.font("Courier").fontSize(9);

    const previewLines = summary.gcodePreviewLines || [];
    if (previewLines.length === 0) {
      doc.font("Helvetica").fontSize(11).text("No G-code preview available");
    } else {
      previewLines.forEach((line, idx) => {
        doc.text(`${String(idx + 1).padStart(2, "0")}: ${line}`);
      });
    }

    doc.font("Helvetica");

    doc.end();

    stream.on("finish", () => resolve(reportPath));
    stream.on("error", reject);
  });
};
