
const express = require("express");
console.log("SETTLEMENT ROUTES LOADED");
const router = express.Router();

const Group = require("../models/Group");
const Expense = require("../models/Expense");
const authMiddleware = require("../middleware/authMiddleware");
const calculateSettlements = require("../utils/settlement");

router.get("/test", (req, res) => {
  res.json({ message: "Settlement route is working!" });
});
// GET group settlements
router.get("/:id/settlements", authMiddleware, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    if (group.owner.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You are not authorized to view these settlements",
      });
    }

    const expenses = await Expense.find({
      group: group._id,
    });

    const members = group.members;

    const total = expenses.reduce(
      (sum, expense) => sum + Number(expense.amount),
      0
    );

    const share = members.length ? total / members.length : 0;

    const balances = members.map((member) => {
      const paid = expenses
        .filter((expense) => expense.paidBy === member)
        .reduce((sum, expense) => sum + Number(expense.amount), 0);

      return {
        name: member,
        paid: Math.round(paid * 100) / 100,
        share: Math.round(share * 100) / 100,
        balance: Math.round((paid - share) * 100) / 100,
      };
    });

    const payments = calculateSettlements(members, expenses);

    res.status(200).json({
      total: Math.round(total * 100) / 100,
      share: Math.round(share * 100) / 100,
      balances,
      payments,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error calculating settlements",
      error: error.message,
    });
  }
});

module.exports = router;
