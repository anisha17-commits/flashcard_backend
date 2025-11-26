// backend/routes/uploadRoutes.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 12 * 1024 * 1024 } });
const ctrl = require("../controllers/uploadController");

router.post("/extract", upload.single("file"), ctrl.uploadAndExtract);

module.exports = router;



