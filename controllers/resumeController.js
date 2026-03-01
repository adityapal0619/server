import Resume from "../models/Resume.js";
import cloudinary from "../config/cloudinary.js";
import streamifier from "streamifier";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

export const uploadResume = async (req, res) => {
  try {

    let fileText = "";
    let pastedText = "";
    let fileUrl = null;

    // 🔹 If file uploaded → extract text
    if (req.file) {

      const uint8Array = new Uint8Array(req.file.buffer);
      const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
      const pdf = await loadingTask.promise;

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const strings = content.items.map(item => item.str);
        fileText += strings.join(" ") + " ";
      }

      // Upload file to Cloudinary
      const uploadStream = () =>
        new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: "resumes", resource_type: "raw" },
            (error, result) => {
              if (result) resolve(result);
              else reject(error);
            }
          );

          streamifier.createReadStream(req.file.buffer).pipe(stream);
        });

      const cloudResult = await uploadStream();
      fileUrl = cloudResult.secure_url;
    }

    // 🔹 If user pasted text
    if (req.body.resumeText && req.body.resumeText.trim()) {
      pastedText = req.body.resumeText.trim();
    }

    // 🔹 If neither provided
    if (!fileText && !pastedText) {
      return res.status(400).json({ message: "No resume provided" });
    }

    const combinedText = (fileText + " " + pastedText).trim();

    const resume = await Resume.create({
      user: req.user._id,
      title: req.body.title || "Untitled Resume",
      fileUrl,
      fileText,
      pastedText,
      combinedText,
      preferences: req.body.preferences
    });

    res.status(201).json({
      message: "Resume uploaded successfully",
      resume
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Resume upload failed" });
  }
};