// backend/middleware/authMiddleware.js
const jwt = require("jsonwebtoken");
const SECRET = process.env.JWT_SECRET || "FLASHFLOW_SECRET";

module.exports = (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.split(" ")[1] : null;

    if (!token)
      return res.status(401).json({ msg: "No token provided" });

    const decoded = jwt.verify(token, SECRET);

    req.user = decoded.id;
    next();
  } catch (err) {
    console.error("Auth error:", err.message);
    return res.status(401).json({ msg: "Invalid token" });
  }
};





