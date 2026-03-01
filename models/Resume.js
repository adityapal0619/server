import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  title: String,
  fileUrl: String,
  resumeText: String,
  isPrimary: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

export default mongoose.model("Resume", resumeSchema);