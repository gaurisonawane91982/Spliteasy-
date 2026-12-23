
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const expenseRoutes = require("./routes/expenseRoutes");
const personRoutes = require("./routes/personRoutes");
const authRoutes = require("./routes/authRoutes");
const groupRoutes = require("./routes/groupRoutes");
const settlementRoutes = require("./routes/settlementRoutes");
require("dotenv").config();

const app = express();
app.get("/test-server", (req, res) => {
    res.json({ message: "Main server route is working!" });
});

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/groups", settlementRoutes);
app.use("/api/groups", expenseRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/people", personRoutes);
app.use("/api/auth", authRoutes);


// Test route
app.get("/", (req, res) => {
    res.send("SplitEasy Backend is Running!");
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "OK",
        message: "SplitEasy Backend is healthy!"
    });
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully");

        // Start server
        const PORT = 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("MongoDB connection error:", error);
    });
