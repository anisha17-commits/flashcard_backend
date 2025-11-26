// backend/routes/generate.js
const express = require('express');
const auth = require('../middleware/authMiddleware');
const qg = require('../utils/questionGen');
const translator = require('../utils/translator');

const router = express.Router();

router.post('/', auth, async (req, res) => {
  try {
    const { text, language } = req.body;
    let t = text;
    if (language && language !== 'auto' && language !== 'en') t = await translator(text, language);
    const cards = qg.generateFromText(t, 80);
    res.json({ cards });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Generate error' });
  }
});

module.exports = router;

