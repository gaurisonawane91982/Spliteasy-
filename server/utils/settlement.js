
function calculateSettlements(members, expenses) {
  const totalSpent = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0
  );

  const share = totalSpent / members.length;

  const balances = members.map((member) => {
    const paid = expenses
      .filter((expense) => expense.paidBy === member)
      .reduce((total, expense) => total + Number(expense.amount), 0);

    return {
      name: member,
      balance: Math.round((paid - share) * 100) / 100,
    };
  });

  const debtors = balances
  .filter((person) => person.balance < -0.009)
  .sort((a, b) => a.balance - b.balance)
  .map((person) => ({ ...person }));
  
  const creditors = balances
    .filter((person) => person.balance > 0.009)
    .map((person) => ({ ...person }));

  const payments = [];

  while (debtors.length > 0 && creditors.length > 0) {
    const debtor = debtors[0];
    const creditor = creditors[0];

    const amount = Math.round(
      Math.min(-debtor.balance, creditor.balance) * 100
    ) / 100;

    if (amount < 0.01) break;

    payments.push({
      from: debtor.name,
      to: creditor.name,
      amount,
    });

    debtor.balance = Math.round((debtor.balance + amount) * 100) / 100;
    creditor.balance = Math.round((creditor.balance - amount) * 100) / 100;

    if (Math.abs(debtor.balance) < 0.01) debtors.shift();
    if (Math.abs(creditor.balance) < 0.01) creditors.shift();
  }

  return payments;
}

module.exports = calculateSettlements;
