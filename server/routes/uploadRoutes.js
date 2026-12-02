const express = require("express");
const multer = require("multer");
const protect = require("../middleware/protectMiddleware");
const { uploadFiles, getFileById } = require("../controllers/uploadController");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 12 * 1024 * 1024, // 12 MB per file (safe under 16 MB MongoDB BSON limit)
    files: 5,
  },
});

router.post("/", protect, upload.array("files", 5), uploadFiles);
router.get("/:id", getFileById);

module.exports = router;
