const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const dotenv = require("dotenv");

// Load Environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middlewares
app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:3001"],
  credentials: true
}));
app.use(morgan("dev"));
app.use(express.json());

// Routes
const authRouter = require("./routes/auth");
app.use("/api/auth", authRouter);

// Health check endpoint
app.get("/health", (req, res) => {
  const { provider } = require("./config/db");
  res.status(200).json({ 
    status: "healthy", 
    provider: provider,
    timestamp: new Date().toISOString() 
  });
});

// Start Server
app.listen(PORT, () => {
  const { provider } = require("./config/db");
  console.log(`=========================================`);
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 Database Provider Selected: [${provider.toUpperCase()}]`);
  console.log(`=========================================`);
});
