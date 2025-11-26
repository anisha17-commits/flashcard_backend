// backend/routes/flashcardRoutes.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const ctrl = require("../controllers/flashcardController");

router.post("/generate", auth, ctrl.generateFlashcards);
router.get("/", auth, ctrl.getAllFlashcards);
router.patch("/:id/favorite", auth, ctrl.toggleFavorite);
router.post("/saveMany", auth, ctrl.saveMany);

module.exports = router;


