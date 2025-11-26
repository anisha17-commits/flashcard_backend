const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const { updateProgress, getProgress } = require("../controllers/progressController");

router.post("/update", auth, updateProgress);
router.get("/", auth, getProgress);

module.exports = router;
