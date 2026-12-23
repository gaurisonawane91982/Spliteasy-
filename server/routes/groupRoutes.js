
const express = require("express");
const router = express.Router();

const Group = require("../models/Group");
const Expense = require("../models/Expense");
const authMiddleware = require("../middleware/authMiddleware");

// GET all groups belonging to logged-in user
router.get("/", authMiddleware, async (req, res) => {
    try {
        const groups = await Group.find({
            owner: req.user.id
        });

        res.status(200).json(groups);

    } catch (error) {
        res.status(500).json({
            message: "Server error"
        });
    }
});

// CREATE a new group
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { name, members } = req.body;

        if (!name || !members || !Array.isArray(members)) {
            return res.status(400).json({
                message: "Group name and members are required"
            });
        }

        const group = await Group.create({
            name,
            owner: req.user.id,
            members
        });

        res.status(201).json({
            message: "Group created successfully",
            group
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// DELETE a group and its expenses
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const group = await Group.findOne({
            _id: req.params.id,
            owner: req.user.id
        });

        if (!group) {
            return res.status(404).json({
                message: "Group not found"
            });
        }

        // Delete all expenses belonging to this group
        await Expense.deleteMany({
            group: group._id
        });

        // Delete the group
        await group.deleteOne();

        res.status(200).json({
            message: "Group and its expenses deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error"
        });
    }
});

module.exports = router;
