
import { useState, useEffect } from "react";
import { apiRequest } from "./api";

function SettleUp({ group, onBack }) {
  const [settlements, setSettlements] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchSettlements() {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest(
          `/groups/${group._id}/settlements`
        );

        setSettlements(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchSettlements();
  }, [group._id]);

  return (
    <main className="group-expenses-page">
      <section className="card">
        <button onClick={onBack}>← Back to Expenses</button>

        <p className="dashboard-eyebrow">GROUP SETTLEMENT</p>
        <h1>Settle Up</h1>
        <p>{group.name}</p>
      </section>

      {loading && (
        <section className="card">
          <p>Loading settlements...</p>
        </section>
      )}

      {error && (
        <section className="card">
          <p className="error-message">{error}</p>
          <p>Please try again later.</p>
        </section>
      )}

      {settlements && (
        <>
          <section className="card">
            <h2>Group Summary</h2>

            <div className="summary">
              <div>
                <p>Total Spent</p>
                <h3>₹{settlements.total.toFixed(2)}</h3>
              </div>

              <div>
                <p>Equal Share</p>
                <h3>₹{settlements.share.toFixed(2)}</h3>
              </div>
            </div>
          </section>

          <section className="card">
            <h2>Member Balances</h2>

            {settlements.balances.map((person) => (
              <div className="balance-item" key={person.name}>
                <div>
                  <strong>{person.name}</strong>
                  <p>Paid: ₹{person.paid.toFixed(2)}</p>
                </div>

                <div
                  className={
                    person.balance >= 0 ? "positive" : "negative"
                  }
                >
                  {person.balance > 0
                    ? `Gets ₹${person.balance.toFixed(2)}`
                    : person.balance < 0
                    ? `Owes ₹${Math.abs(person.balance).toFixed(2)}`
                    : "Settled"}
                </div>
              </div>
            ))}
          </section>

          <section className="card">
            <h2>Who Pays Whom?</h2>

            {settlements.payments.length === 0 ? (
              <p>Everyone is settled up! 🎉</p>
            ) : (
              settlements.payments.map((payment, index) => (
                <div className="balance-item" key={index}>
                  <div>
                    <strong>{payment.from}</strong>
                    <p>pays {payment.to}</p>
                  </div>

                  <strong>
                    ₹{payment.amount.toFixed(2)}
                  </strong>
                </div>
              ))
            )}
          </section>
        </>
      )}
    </main>
  );
}

export default SettleUp;
