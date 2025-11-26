// backend/controllers/flashcardController.js
const Flashcard = require("../models/Flashcard");

// helpers: sentence split and keyword extraction
function sentenceSplit(text){
  return text.replace(/\n+/g, ". ").split(/(?<=[.?!])\s+/).map(s=>s.trim()).filter(Boolean);
}
function extractKeywords(text, limit=6){
  const stop = new Set(["the","and","for","with","that","this","from","are","was","were","been","have","has","had","not","but","you","your","what","which"]);
  const words = text.toLowerCase().replace(/[^a-z0-9\s]/g,"").split(/\s+/).filter(w=>w.length>3 && !stop.has(w));
  const freq = {};
  words.forEach(w=> freq[w] = (freq[w]||0)+1);
  return Object.keys(freq).sort((a,b)=>freq[b]-freq[a]).slice(0,limit);
}

exports.generateFlashcards = async (req,res) => {
  try {
    const userId = req.user;
    const { text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ msg: "Text required" });

    const sentences = sentenceSplit(text);
    const keywords = extractKeywords(text, 6);
    const cards = [];

    for (const kw of keywords){
      if (cards.length >= 12) break;
      cards.push({ question: `Define: ${kw}`, answer: `Definition / notes about "${kw}". Context: ${text.slice(0,120)}...`, tags: ["keyword"] });
    }

    for (const s of sentences){
      if (cards.length >= 12) break;
      const lower = s.toLowerCase();
      if (lower.includes(" is ")){
        const parts = s.split(/ is /i);
        cards.push({ question: `What is ${parts[0].trim()}?`, answer: parts.slice(1).join(" is ").trim(), tags: ["definition"] });
      } else {
        const words = s.replace(/[^\w\s]/g,"").split(/\s+/).filter(w=>w.length>3);
        const target = words.sort((a,b)=>b.length-a.length)[0];
        if (target) {
          const re = new RegExp(`\\b${target}\\b`, "i");
          cards.push({ question: s.replace(re, "_____"), answer: target, tags: ["cloze"] });
        } else {
          cards.push({ question: s.slice(0,60)+"...", answer: s, tags: ["summary"] });
        }
      }
    }

    if (!cards.length) cards.push({ question: text.slice(0,60)+"...", answer: text, tags: ["summary"] });

    const docs = cards.map(c => ({ user: userId, question: c.question, answer: c.answer, tags: c.tags || [] }));
    const created = await Flashcard.insertMany(docs);

    res.json(created);
  } catch(err){
    console.error("generate error:",err);
    res.status(500).json({ msg: "Server error" });
  }
};

exports.getAllFlashcards = async (req,res)=>{
  try {
    const list = await Flashcard.find({ user: req.user }).sort({ createdAt: -1 });
    res.json(list);
  } catch(err){ console.error(err); res.status(500).json({ msg: "Server error" }); }
};

exports.toggleFavorite = async (req,res)=>{
  try {
    const card = await Flashcard.findById(req.params.id);
    if (!card) return res.status(404).json({ msg: "Not found" });
    if (String(card.user) !== String(req.user)) return res.status(403).json({ msg: "Forbidden" });
    card.favorited = !card.favorited;
    await card.save();
    res.json({ id: card._id, favorited: card.favorited });
  } catch(err){ console.error(err); res.status(500).json({ msg: "Server error" }); }
};

exports.saveMany = async (req,res)=>{
  try {
    const userId = req.user;
    const { cards } = req.body;
    if (!Array.isArray(cards) || !cards.length) return res.status(400).json({ msg: "cards array required" });
    const docs = cards.map(c => ({ user: userId, question: c.frontText || c.question, answer: c.backText || c.answer, tags: c.tags || [] }));
    const created = await Flashcard.insertMany(docs);
    res.json({ createdCount: created.length, created });
  } catch(err){ console.error(err); res.status(500).json({ msg: "Server error" }); }
};

