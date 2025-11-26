// backend/controllers/quizController.js
const _ = require("lodash"); // optional (we won't require lodash; use native functions)
const Flashcard = require("../models/Flashcard");

// Helper: shuffle array in-place
function shuffle(arr){ for(let i=arr.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]] } return arr; }

// Create distractors from other answers
function pickDistractors(correct, pool, count=3){
  const distractors = [];
  // pool are strings (answers)
  const candidates = pool.filter(x => x && x !== correct);
  shuffle(candidates);
  for (let i=0;i<candidates.length && distractors.length<count;i++){
    if (!distractors.includes(candidates[i])) distractors.push(candidates[i]);
  }
  // if not enough, create simple variants
  while (distractors.length < count) {
    // naive: scramble words of correct answer
    const words = correct.split(/\s+/).filter(Boolean);
    if (words.length>1){
      const s = shuffle([...words]).slice(0, Math.max(1, Math.floor(words.length/2))).join(" ");
      if (!distractors.includes(s) && s !== correct) distractors.push(s);
    } else {
      // fallback: append small suffix
      distractors.push(correct + " (alt)");
    }
  }
  return distractors.slice(0,count);
}

exports.generateQuiz = async (req, res) => {
  try {
    const userId = req.user;
    const { cards, numQuestions = 5 } = req.body;

    // If cards supplied in body, use them; else fetch user's saved cards
    let cardSet = [];
    if (Array.isArray(cards) && cards.length) {
      // normalize: accept objects with question/answer or frontText/backText
      cardSet = cards.map(c => ({
        question: c.question || c.frontText || c.q || "",
        answer: c.answer || c.backText || c.a || ""
      })).filter(c=>c.question && c.answer);
    } else {
      const dbcards = await Flashcard.find({ user: userId });
      cardSet = dbcards.map(d => ({ question: d.question, answer: d.answer }));
    }

    if (!cardSet.length) return res.status(400).json({ msg: "No cards available for quiz" });

    // Build pool of answers
    const answersPool = cardSet.map(c=>c.answer);

    // select questions randomly
    const selected = shuffle([...cardSet]).slice(0, Math.min(numQuestions, cardSet.length));

    const quiz = selected.map(item => {
      const correct = item.answer;
      const distractors = pickDistractors(correct, answersPool, 3);
      const options = shuffle([correct, ...distractors]);
      const answerIndex = options.findIndex(o => o === correct);
      return {
        id: Buffer.from(item.question).toString('base64').slice(0,12), // small id
        question: item.question,
        options,
        answerIndex
      };
    });

    return res.json({ quiz });
  } catch (err) {
    console.error("generateQuiz error:", err);
    return res.status(500).json({ msg: "Server error" });
  }
};

exports.evaluateQuiz = async (req, res) => {
  try {
    const { quiz, answers } = req.body; // quiz array and user answers map
    if (!Array.isArray(quiz)) return res.status(400).json({ msg: "quiz required" });

    let correct = 0;
    const details = quiz.map((q, idx) => {
      const selected = answers && typeof answers[idx] !== 'undefined' ? answers[idx] : null;
      const isCorrect = selected === q.answerIndex;
      if (isCorrect) correct++;
      return { question: q.question, selected, correctIndex: q.answerIndex, isCorrect };
    });

    res.json({ total: quiz.length, correct, details });
  } catch (err) {
    console.error("evaluateQuiz error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};
