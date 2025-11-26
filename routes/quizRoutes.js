// backend/routes/quizRoutes.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const controller = require("../controllers/quizController");

router.post("/generate", auth, controller.generateQuiz); // accepts { cards, numQuestions }
router.post("/evaluate", auth, controller.evaluateQuiz); // optional: server-side evaluate (not used by frontend)

module.exports = router;

