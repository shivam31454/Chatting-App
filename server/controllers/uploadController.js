const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const File = require("../models/fileModel");

const SAFE_INLINE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/gif",
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
  "audio/webm",
  "video/mp4",
  "video/webm",
  "application/pdf",
]);

// UPLOAD ONE OR MORE FILES TO MONGODB
const uploadFiles = asyncHandler(async (req, res) => {
  const incoming =
    req.files && req.files.length > 0
      ? req.files
      : req.file
      ? [req.file]
      : [];

  if (incoming.length === 0) {
    return res.status(400).json({ message: "No files uploaded" });
  }

  const savedFiles = await Promise.all(
    incoming.map(async (item) => {
      const doc = await File.create({
        filename: (item.originalname || "file").replace(/[\r\n"]/g, "_"),
        contentType: item.mimetype || "application/octet-stream",
        size: item.size,
        data: item.buffer,
        uploadedBy: req.user?._id,
      });

      return {
        _id: doc._id,
        filename: doc.filename,
        contentType: doc.contentType,
        size: doc.size,
        url: `/api/upload/${doc._id}`,
      };
    })
  );

  res.status(201).json({ files: savedFiles });
});

// STREAM A STORED FILE BY ID
const getFileById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid file ID" });
  }

  const file = await File.findById(id);
  if (!file) {
    return res.status(404).json({ message: "File not found" });
  }

  const mime = (file.contentType || "application/octet-stream").toLowerCase();
  const isSafeInline = SAFE_INLINE_TYPES.has(mime);
  const safeFilename = encodeURIComponent(file.filename || "file");

  res.set({
    "Content-Type": isSafeInline ? mime : "application/octet-stream",
    "Content-Disposition": `${
      isSafeInline ? "inline" : "attachment"
    }; filename="${safeFilename}"`,
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "sandbox",
    "Cache-Control": "public, max-age=31536000, immutable",
  });

  res.send(file.data);
});

module.exports = { uploadFiles, getFileById };
