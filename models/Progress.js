const mongoose = require("mongoose");

const progressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  totalReviewed: { type: Number, default: 0 },
  correctAnswers: { type: Number, default: 0 }
});

module.exports = mongoose.model("Progress", progressSchema);
