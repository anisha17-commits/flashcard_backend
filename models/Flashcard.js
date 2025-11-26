// backend/models/Flashcard.js
const mongoose = require("mongoose");
const flashcardSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  question: { type: String, required: true },
  answer: { type: String, required: true },
  tags: [String],
  favorited: { type: Boolean, default: false }
},{ timestamps: true });
module.exports = mongoose.models.Flashcard || mongoose.model("Flashcard", flashcardSchema);
