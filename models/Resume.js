import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  title: String,

  // File storage
  fileUrl: String,
  fileText: String,        // Extracted from PDF

  // Manual input
  pastedText: String,      // Text user typed

  // Combined (for AI/search processing)
  combinedText: String,

  preferences: String,

  isPrimary: {
    type: Boolean,
    default: false
  }

}, { timestamps: true });

export default mongoose.model("Resume", resumeSchema);