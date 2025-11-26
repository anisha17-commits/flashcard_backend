const Progress = require("../models/Progress");

exports.updateProgress = async (req, res) => {
  const { correct } = req.body;

  let progress = await Progress.findOne({ userId: req.user });

  if (!progress)
    progress = await Progress.create({ userId: req.user });

  progress.totalReviewed++;
  if (correct) progress.correctAnswers++;

  await progress.save();

  res.json(progress);
};

exports.getProgress = async (req, res) => {
  const progress = await Progress.findOne({ userId: req.user });
  res.json(progress);
};
