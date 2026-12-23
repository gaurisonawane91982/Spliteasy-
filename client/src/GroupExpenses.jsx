
import { useState, useEffect } from "react";
import { apiRequest } from "./api";
import SettleUp from "./SettleUp";


function GroupExpenses({ group, onBack }) {
  const [expenses, setExpenses] = useState([]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showSettleUp, setShowSettleUp] = useState(false);

  const [editingExpenseId, setEditingExpenseId] = useState(null);
  const [editDescription, setEditDescription] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editPaidBy, setEditPaidBy] = useState("");

  async function fetchExpenses() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest(`/groups/${group._id}/expenses`);
      setExpenses(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchExpenses();
  }, [group._id]);

  async function addExpense(e) {
    e.preventDefault();
    setError("");

    if (!description.trim() || Number(amount) <= 0 || !paidBy) {
      setError("Please enter valid expense details.");
      return;
    }

    try {
      const data = await apiRequest(`/groups/${group._id}/expenses`, {
        method: "POST",
        body: JSON.stringify({
          description: description.trim(),
          amount: Number(amount),
          paidBy,
        }),
      });

      setExpenses((previous) => [data, ...previous]);
      setDescription("");
      setAmount("");
      setPaidBy("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteExpense(expenseId) {
    if (!window.confirm("Delete this expense?")) return;

    try {
      await apiRequest(
        `/groups/${group._id}/expenses/${expenseId}`,
        { method: "DELETE" }
      );

      setExpenses((previous) =>
        previous.filter((expense) => expense._id !== expenseId)
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function saveEditedExpense(expenseId) {
    setError("");

    if (!editDescription.trim() || Number(editAmount) <= 0 || !editPaidBy) {
      setError("Please enter valid expense details.");
      return;
    }

    try {
      const updatedExpense = await apiRequest(
        `/groups/${group._id}/expenses/${expenseId}`,
        {
          method: "PUT",
          body: JSON.stringify({
            description: editDescription.trim(),
            amount: Number(editAmount),
            paidBy: editPaidBy,
          }),
        }
      );

      setExpenses((previous) =>
        previous.map((expense) =>
          expense._id === expenseId ? updatedExpense : expense
        )
      );

      setEditingExpenseId(null);
      setEditDescription("");
      setEditAmount("");
      setEditPaidBy("");
    } catch (err) {
      setError(err.message);
    }
  }

  function cancelEditing() {
    setEditingExpenseId(null);
    setEditDescription("");
    setEditAmount("");
    setEditPaidBy("");
  }

  const totalSpent = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0
  );

  const equalShare =
    group.members.length > 0 ? totalSpent / group.members.length : 0;

  function getBalance(person) {
    const paid = expenses
      .filter((expense) => expense.paidBy === person)
      .reduce((total, expense) => total + Number(expense.amount), 0);

    return {
      paid,
      balance: paid - equalShare,
    };
  }
if (showSettleUp) {
  return (
    <SettleUp
      group={group}
      onBack={() => setShowSettleUp(false)}
    />
  );
}
  return (
    <main className="group-expenses-page">
      <section className="card">
        <button type="button" onClick={onBack}>
          ← Back to Groups
        </button>

        <div className="group-header-content">
          <div>
            <p className="dashboard-eyebrow">GROUP OVERVIEW</p>
            <h1>{group.name}</h1>
            <p className="group-members">
              {group.members.length} members · {group.members.join(", ")}
            </p>
          </div>

          <span className="group-members-badge">
            {group.members.length} Members
          </span>
          <button
  type="button"
  onClick={() => setShowSettleUp(true)}
>
  💰 Settle Up
</button>
        </div>
      </section>

      <section className="card">
        <h2>Add a new expense</h2>
        <p className="section-description">
          Enter the details below to record a shared expense.
        </p>

        <form onSubmit={addExpense} className="form">
          <input
            type="text"
            placeholder="What was the expense?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <input
            type="number"
            placeholder="Amount in ₹"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />

          <select
            value={paidBy}
            onChange={(e) => setPaidBy(e.target.value)}
            required
          >
            <option value="">Who paid?</option>
            {group.members.map((person) => (
              <option key={person} value={person}>
                {person}
              </option>
            ))}
          </select>

          <button type="submit">Add Expense</button>
        </form>

        {error && <p className="error-message">{error}</p>}
      </section>

      <section className="card">
        <h2>Expense history</h2>
        <p className="section-description">
          Keep track of every expense recorded in this group.
        </p>

        {loading ? (
          <p>Loading expenses...</p>
        ) : expenses.length === 0 ? (
          <p>No expenses yet. Add your first expense!</p>
        ) : (
          expenses.map((expense) => (
            <div className="expense-item" key={expense._id}>
              {editingExpenseId === expense._id ? (
                <form
                  className="edit-expense-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveEditedExpense(expense._id);
                  }}
                >
                  <input
                    type="text"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    placeholder="Expense description"
                    required
                  />

                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
                    placeholder="Amount"
                    required
                  />

                  <select
                    value={editPaidBy}
                    onChange={(e) => setEditPaidBy(e.target.value)}
                    required
                  >
                    {group.members.map((person) => (
                      <option key={person} value={person}>
                        {person}
                      </option>
                    ))}
                  </select>

                  <button type="submit">Save</button>

                  <button
                    type="button"
                    className="delete-btn"
                    onClick={cancelEditing}
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <>
                  <div>
                    <strong>{expense.description}</strong>
                    <p>Paid by {expense.paidBy}</p>
                  </div>

                  <div className="expense-actions">
                    <strong>
                      ₹{Number(expense.amount).toFixed(2)}
                    </strong>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingExpenseId(expense._id);
                        setEditDescription(expense.description);
                        setEditAmount(String(expense.amount));
                        setEditPaidBy(expense.paidBy);
                      }}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => deleteExpense(expense._id)}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </section>

      <section className="card">
        <h2>📊 Group Summary</h2>

        <div className="summary">
          <div>
            <p>Total Spent</p>
            <h3>₹{totalSpent.toFixed(2)}</h3>
          </div>

          <div>
            <p>Equal Share</p>
            <h3>₹{equalShare.toFixed(2)}</h3>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>💰 Who Owes Whom?</h2>

        {group.members.map((person) => {
          const result = getBalance(person);

          return (
            <div className="balance-item" key={person}>
              <div>
                <strong>{person}</strong>
                <p>Paid: ₹{result.paid.toFixed(2)}</p>
              </div>

              <div className={result.balance >= 0 ? "positive" : "negative"}>
                {result.balance > 0
                  ? `Gets back ₹${result.balance.toFixed(2)}`
                  : result.balance < 0
                  ? `Owes ₹${Math.abs(result.balance).toFixed(2)}`
                  : "Settled up"}
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
}

export default GroupExpenses;
