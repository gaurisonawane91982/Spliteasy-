
import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [people, setPeople] = useState([])
  const [newPerson, setNewPerson] = useState('')
  const [expenses, setExpenses] = useState([])
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [paidBy, setPaidBy] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  // Load people and expenses from MongoDB
useEffect(() => {
  async function fetchData() {
    try {
      setLoading(true)
      setError('')

      const peopleResponse = await fetch('http://localhost:5000/api/people')
      const expensesResponse = await fetch('http://localhost:5000/api/expenses')

      if (!peopleResponse.ok || !expensesResponse.ok) {
        throw new Error('Unable to load data from server')
      }

      const peopleData = await peopleResponse.json()
      const expensesData = await expensesResponse.json()

      setPeople(peopleData.map(person => person.name))

      setExpenses(expensesData.map(expense => ({
        id: expense._id,
        description: expense.description,
        amount: expense.amount,
        paidBy: expense.paidBy
      })))

    } catch (error) {
      console.error('Error loading data:', error)
      setError('Could not connect to the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  fetchData()
}, [])

  // Add a friend
 async function addPerson(e) {
  e.preventDefault()

  const name = newPerson.trim()

  if (!name) return

  if (people.length >= 6) {
    alert('Maximum 6 people allowed')
    return
  }

  if (people.some(person => person.toLowerCase() === name.toLowerCase())) {
    alert('This person is already added')
    return
  }

  try {
    const response = await fetch('http://localhost:5000/api/people', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name })
    })

    const data = await response.json()

    if (!response.ok) {
      alert(data.message || 'Could not add friend')
      return
    }

    setPeople([...people, data.name])
    setNewPerson('')

  } catch (error) {
    console.error(error)
    alert('Could not connect to the server')
  }
}
  // Add an expense
  async function addExpense(e) {
  e.preventDefault()

  if (!description.trim() || Number(amount) <= 0 || !paidBy) {
    alert('Please enter valid expense details')
    return
  }

  try {
    const response = await fetch('http://localhost:5000/api/expenses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        description: description.trim(),
        amount: Number(amount),
        paidBy: paidBy
      })
    })

    const data = await response.json()

    if (!response.ok) {
      alert(data.message || 'Could not add expense')
      return
    }

    setExpenses([...expenses, {
      id: data._id,
      description: data.description,
      amount: data.amount,
      paidBy: data.paidBy
    }])

    setDescription('')
    setAmount('')

  } catch (error) {
    console.error(error)
    alert('Could not connect to the server')
  }
}
  async function deleteExpense(id) {
  try {
    const response = await fetch(`http://localhost:5000/api/expenses/${id}`, {
      method: 'DELETE'
    })

    if (!response.ok) {
      alert('Could not delete expense')
      return
    }

    setExpenses(expenses.filter(expense => expense.id !== id))

  } catch (error) {
    console.error(error)
    alert('Could not connect to the server')
  }
}

  // Calculate totals
  const totalSpent = expenses.reduce(
    (total, expense) => total + expense.amount,
    0
  )

  const equalShare = people.length > 0
    ? totalSpent / people.length
    : 0

  // Calculate each person's balance
  function getBalance(person) {
    const paid = expenses
      .filter(expense => expense.paidBy === person)
      .reduce((total, expense) => total + expense.amount, 0)

    return {
      paid,
      balance: paid - equalShare
    }
  }

  return (
    <div className="app">
            {loading && <p>Loading your SplitEasy data...</p>}

      {error && <p className="error-message">{error}</p>}
      <header>
        <h1>SplitEasy 💸</h1>
        <p>Split expenses. Share memories. Stay friends.</p>
      </header>

      <main>
        <section className="card">
          <h2>👥 Your Group</h2>

          <form onSubmit={addPerson} className="form">
            <input
              type="text"
              placeholder="Enter friend's name"
              value={newPerson}
              onChange={e => setNewPerson(e.target.value)}
              disabled={people.length >= 6}
            />
            <button type="submit" disabled={people.length >= 6}>
              Add Friend
            </button>
          </form>

          <div className="people-list">
            {people.map(person => (
              <span className="person" key={person}>
                {person}
              </span>
            ))}
          </div>

          <p>{people.length}/6 members added</p>
        </section>

        <section className="card">
          <h2>➕ Add an Expense</h2>

          <form onSubmit={addExpense} className="form expense-form">
            <input
              type="text"
              placeholder="What was the expense?"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />

            <input
              type="number"
              placeholder="Amount in ₹"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={e => setAmount(e.target.value)}
            />

            <select
              value={paidBy}
              onChange={e => setPaidBy(e.target.value)}
              disabled={people.length === 0}
            >
              <option value="">Who paid?</option>
              {people.map(person => (
                <option key={person} value={person}>
                  {person}
                </option>
              ))}
            </select>

            <button type="submit" disabled={people.length < 2}>
              Add Expense
            </button>
          </form>

          {people.length < 2 && (
            <p>Add at least 2 friends to start tracking expenses.</p>
          )}
        </section>

        <section className="card">
          <h2>📋 Expense History</h2>

          {expenses.length === 0 ? (
            <p>No expenses yet. Add your first expense!</p>
          ) : (
            expenses.map(expense => (
              <div className="expense-item" key={expense.id}>
                <div>
                  <strong>{expense.description}</strong>
                  <p>Paid by {expense.paidBy}</p>
                </div>

                <div className="expense-actions">
                  <strong>₹{expense.amount.toFixed(2)}</strong>
                  <button
                    className="delete-btn"
                    onClick={() => deleteExpense(expense.id)}
                  >
                    Delete
                  </button>
                </div>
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

          {people.length === 0 ? (
            <p>Add friends to see their balances.</p>
          ) : (
            people.map(person => {
              const result = getBalance(person)

              return (
                <div className="balance-item" key={person}>
                  <div>
                    <strong>{person}</strong>
                    <p>Paid: ₹{result.paid.toFixed(2)}</p>
                  </div>

                  <div className={result.balance >= 0 ? 'positive' : 'negative'}>
                    {result.balance > 0
                      ? `Gets back ₹${result.balance.toFixed(2)}`
                      : result.balance < 0
                      ? `Owes ₹${Math.abs(result.balance).toFixed(2)}`
                      : 'Settled up'}
                  </div>
                </div>
              )
            })
          )}
        </section>
      </main>

      <footer>
        <p>Made with ❤️ using React | SplitEasy</p>
      </footer>
    </div>
  )
}

export default App
