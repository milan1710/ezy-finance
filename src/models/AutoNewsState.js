import mongoose from "mongoose";

const AutoNewsStateSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    value: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.AutoNewsState || mongoose.model("AutoNewsState", AutoNewsStateSchema);
