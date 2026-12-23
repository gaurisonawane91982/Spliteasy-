
const test = require("node:test");
const assert = require("node:assert");
const calculateSettlements = require("../utils/settlement");

// Test 1: Three people
test("Three people settlement", () => {
  const members = ["Aman", "Riya", "Karan"];

  const expenses = [
    { paidBy: "Aman", amount: 900 },
    { paidBy: "Riya", amount: 300 },
  ];

  const result = calculateSettlements(members, expenses);

  assert.deepStrictEqual(result, [
    { from: "Karan", to: "Aman", amount: 400 },
    { from: "Riya", to: "Aman", amount: 100 },
  ]);
});

// Test 2: Four people
test("Four people settlement", () => {
  const members = ["A", "B", "C", "D"];

  const expenses = [
    { paidBy: "A", amount: 1000 },
    { paidBy: "B", amount: 600 },
  ];

  const result = calculateSettlements(members, expenses);

  assert.strictEqual(result.length, 3);
});

// Test 3: Everyone paid equally
test("Already even", () => {
  const members = ["A", "B", "C"];

  const expenses = [
    { paidBy: "A", amount: 300 },
    { paidBy: "B", amount: 300 },
    { paidBy: "C", amount: 300 },
  ];

  const result = calculateSettlements(members, expenses);

  assert.deepStrictEqual(result, []);
});

// Test 4: No expenses
test("No expenses", () => {
  const members = ["A", "B", "C"];

  const result = calculateSettlements(members, []);

  assert.deepStrictEqual(result, []);
});
