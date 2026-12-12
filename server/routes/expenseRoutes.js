
const express = require("express");
const router = express.Router();

const Expense = require("../models/Expense");
const Person = require("../models/Person");

// GET all expenses
router.get("/", async (req, res) => {
    try {
        const expenses = await Expense.find().sort({ date: -1 });
        res.status(200).json(expenses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


router.post("/", async (req, res) => {
    try {
        const { description, amount, paidBy } = req.body;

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

        const person = await Person.findOne({ name: paidBy });

        if (!person) {
            return res.status(400).json({
                message: "Person does not exist"
            });
        }

        const expense = new Expense({
            description,
            amount,
            paidBy
        });

        await expense.save();

        res.status(201).json(expense);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


router.put("/:id", async (req, res) => {
    try {
        const { description, amount, paidBy } = req.body;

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

        const person = await Person.findOne({ name: paidBy });

        if (!person) {
            return res.status(400).json({
                message: "Person does not exist"
            });
        }

        const expense = await Expense.findByIdAndUpdate(
            req.params.id,
            { description, amount, paidBy },
            { new: true, runValidators: true }
        );

        if (!expense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.status(200).json(expense);

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(404).json({
                message: "Invalid expense ID"
            });
        }

        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
