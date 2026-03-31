import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    fileName: { type: String, required: true },
    material: { type: String, required: true },
    laserPower: { type: Number, required: true },
    speed: { type: Number, required: true },
    status: {
      type: String,
      enum: ["queued", "running", "paused", "completed", "failed", "simulated"],
      default: "queued"
    },
    progress: { type: Number, default: 0 },
    gcodeFile: { type: String, default: "" },
    toolpath: {
      type: [{ x: Number, y: Number, laserOn: Boolean }],
      default: []
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" } }
);

export default mongoose.model("Job", jobSchema);
