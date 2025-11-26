// backend/controllers/uploadController.js
const pdfParse = require("pdf-parse");

exports.extractTextFromPdfBuffer = async (buffer) => {
  const data = await pdfParse(buffer);
  return data.text;
};

exports.uploadAndExtract = async (req,res)=>{
  try {
    if (!req.file) return res.status(400).json({ msg: "No file uploaded" });
    const mimetype = req.file.mimetype;
    if (mimetype === "text/plain") {
      const txt = req.file.buffer.toString("utf8");
      return res.json({ text: txt });
    }
    const text = await exports.extractTextFromPdfBuffer(req.file.buffer);
    return res.json({ text });
  } catch(err){
    console.error(err);
    res.status(500).json({ msg: "Extract failed" });
  }
};
