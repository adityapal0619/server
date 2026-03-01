import Resume from "../models/Resume.js";
import cloudinary from "../config/cloudinary.js";
import streamifier from "streamifier";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const uint8Array = new Uint8Array(req.file.buffer);

    const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
    const pdf = await loadingTask.promise;

    let extractedText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();

      const strings = content.items.map(item => item.str);
      extractedText += strings.join(" ") + " ";
    }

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

    const resume = await Resume.create({
      user: req.user._id,
      title: req.body.title || "Untitled Resume",
      fileUrl: cloudResult.secure_url,
      resumeText: extractedText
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