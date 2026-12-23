
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const expenseRoutes = require("./routes/expenseRoutes");
const personRoutes = require("./routes/personRoutes");
const authRoutes = require("./routes/authRoutes");
const groupRoutes = require("./routes/groupRoutes");
const settlementRoutes = require("./routes/settlementRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Basic test routes
app.get("/", (req, res) => {
  res.send("SplitEasy Backend is Running!");
});

app.get("/test-server", (req, res) => {
  res.json({ message: "Main server route is working!" });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "SplitEasy Backend is healthy!"
  });
});

// API routes
app.use("/api/groups", settlementRoutes);
app.use("/api/groups", expenseRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/people", personRoutes);
app.use("/api/auth", authRoutes);

// Connect to MongoDB and start server
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.log("MongoDB connection error:", error);
  });

module.exports = app;
