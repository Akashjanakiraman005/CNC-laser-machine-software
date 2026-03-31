import mongoose from "mongoose";

const materialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    laserPower: { type: Number, required: true },
    speed: { type: Number, required: true },
    passes: { type: Number, default: 1 }
  },
  { timestamps: true }
);

export default mongoose.model("Material", materialSchema);
