const express = require("express");
const jwt = require("jsonwebtoken");
const { registerUser, loginUser, getMe } = require("../controllers/authController");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "cbit_secret_jwt_key_2026";

/**
 * Authentication verification middleware
 */
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Access denied. Authorization token missing or malformed." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // Injects { id, email, role }
    next();
  } catch (err) {
    return res.status(401).json({ error: "Access token is invalid or expired." });
  }
}

// Public Auth Routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected Profile Route
router.get("/me", authMiddleware, getMe);

module.exports = router;
