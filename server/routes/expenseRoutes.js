
const express = require("express");
const router = express.Router();

const Expense = require("../models/Expense");
const Group = require("../models/Group");
const authMiddleware = require("../middleware/authMiddleware");

// GET all expenses of a group
router.get("/:id/expenses", authMiddleware, async (req, res) => {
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

        const expenses = await Expense.find({
            group: group._id
        }).sort({ date: -1 });

        res.status(200).json(expenses);

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(404).json({
                message: "Group not found"
            });
        }

        res.status(500).json({ message: error.message });
    }
});

// ADD an expense
router.post("/:id/expenses", authMiddleware, async (req, res) => {
    try {
        const { description, amount, paidBy } = req.body;

        const group = await Group.findOne({
            _id: req.params.id,
            owner: req.user.id
        });

        if (!group) {
            return res.status(404).json({
                message: "Group not found"
            });
        }

        if (!description || !description.trim()) {
            return res.status(400).json({
                message: "Description is required"
            });
        }

        if (typeof amount !== "number" || amount <= 0) {
            return res.status(400).json({
                message: "Amount must be greater than 0"
            });
        }

        if (!paidBy || !group.members.includes(paidBy)) {
            return res.status(400).json({
                message: "Paid by must be a group member"
            });
        }

        const expense = await Expense.create({
            description: description.trim(),
            amount,
            paidBy,
            group: group._id
        });

        res.status(201).json(expense);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// EDIT an expense
router.put("/:id/expenses/:expenseId", authMiddleware, async (req, res) => {
    try {
        const { description, amount, paidBy } = req.body;

        const group = await Group.findOne({
            _id: req.params.id,
            owner: req.user.id
        });

        if (!group) {
            return res.status(404).json({
                message: "Group not found"
            });
        }

        if (!description || !description.trim()) {
            return res.status(400).json({
                message: "Description is required"
            });
        }

        if (typeof amount !== "number" || amount <= 0) {
            return res.status(400).json({
                message: "Amount must be greater than 0"
            });
        }

        if (!paidBy || !group.members.includes(paidBy)) {
            return res.status(400).json({
                message: "Paid by must be a group member"
            });
        }

        const expense = await Expense.findOne({
            _id: req.params.expenseId,
            group: group._id
        });

        if (!expense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        expense.description = description.trim();
        expense.amount = amount;
        expense.paidBy = paidBy;

        await expense.save();

        res.status(200).json(expense);

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.status(500).json({ message: error.message });
    }
});

// DELETE an expense
router.delete("/:id/expenses/:expenseId", authMiddleware, async (req, res) => {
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

        const expense = await Expense.findOneAndDelete({
            _id: req.params.expenseId,
            group: group._id
        });

        if (!expense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.status(200).json({
            message: "Expense deleted successfully"
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
