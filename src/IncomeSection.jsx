
import { useState } from 'react';

function IncomeSection({ title, incomes, setIncomes }) {
  const [incomeName, setIncomeName] = useState('');
  const [incomeAmount, setIncomeAmount] = useState('');

  const totalIncome = incomes.reduce(
    (total, income) => total + Number(income.amount),
    0
  );

  const addIncome = (event) => {
    event.preventDefault();

    const name = incomeName.trim();
    const amount = Number(incomeAmount);

    if (!name || !Number.isFinite(amount) || amount <= 0) {
      return;
    }

    setIncomes((previousIncomes) => [
      ...previousIncomes,
      {
        id: `${Date.now()}-${Math.random()}`,
        name,
        amount,
        date: new Date().toISOString().split('T')[0],
      },
    ]);

    setIncomeName('');
    setIncomeAmount('');
  };

  const deleteIncome = (id) => {
    setIncomes((previousIncomes) =>
      previousIncomes.filter((income) => income.id !== id)
    );
  };

  return (
    <section className="panel income-panel">
      <h2>{title}</h2>

      <p className="section-description">
        Record money received from different sources.
      </p>

      <h3>
        Total Additional Income: {totalIncome.toLocaleString()} FCFA
      </h3>

      <form onSubmit={addIncome}>
        <label htmlFor="income-name">Income source</label>

        <input
          id="income-name"
          type="text"
          placeholder="e.g. Tutoring"
          value={incomeName}
          onChange={(event) => setIncomeName(event.target.value)}
          required
        />

        <label htmlFor="income-amount">Amount (FCFA)</label>

        <input
          id="income-amount"
          type="number"
          min="25"
          step="1"
          placeholder="e.g. 10000"
          value={incomeAmount}
          onChange={(event) => setIncomeAmount(event.target.value)}
          required
        />

        <button type="submit" className="add-button">
          Add income
        </button>
      </form>

      <h3>Income history</h3>

      {incomes.length === 0 ? (
        <p>No additional income recorded yet.</p>
      ) : (
        <ul className="expense-list">
          {incomes.map((income) => (
            <li key={income.id} className="expense-item">
              <div className="expense-details">
                <strong>{income.name}</strong>
                <span>{income.date}</span>
              </div>

              <div className="expense-actions">
                <strong>
                  {Number(income.amount).toLocaleString()} FCFA
                </strong>

                <button
                  type="button"
                  className="delete-button"
                  onClick={() => deleteIncome(income.id)}
                  aria-label={`Delete ${income.name}`}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default IncomeSection;
