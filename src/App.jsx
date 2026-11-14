import { useEffect, useState } from 'react';
import './App.css';
import IncomeSection from './IncomeSection';

const DEFAULT_BALANCE = 50000; 
const ACCOUNTS_KEY = 'mboa-demo-accounts';
const LOGGED_IN_USER_KEY = 'mboa-logged-in-user';
const LOGGED_IN_EMAIL_KEY = 'mboa-logged-in-email';

function readSavedValue(key, fallback) {
  try {
    const savedValue = localStorage.getItem(key);

    return savedValue === null
      ? fallback
      : JSON.parse(savedValue);
  } catch {
    return fallback;
  }
}

function readAccounts() {
  const accounts = readSavedValue(ACCOUNTS_KEY, []);
  return Array.isArray(accounts) ? accounts : [];
}

function App() {
  const [showPassword, setShowPassword] = useState(false);

  const [screen, setScreen] = useState(() => {
    if (localStorage.getItem(LOGGED_IN_USER_KEY)) {
      return 'dashboard';
    }

    return readAccounts().length > 0 ? 'login' : 'signup';
  });

  const [userName, setUserName] = useState(
    () => localStorage.getItem(LOGGED_IN_USER_KEY) || ''
  );

  const [email, setEmail] = useState(
    () => localStorage.getItem(LOGGED_IN_EMAIL_KEY) || ''
  );

  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [authMessage, setAuthMessage] = useState('');

  const [expenses, setExpenses] = useState(() => {
    const saved = readSavedValue('mboa-expenses', []);
    return Array.isArray(saved) ? saved : [];
  });

  const [incomes, setIncomes] = useState(() => {
    const saved = readSavedValue('mboa-incomes' , []);
    return Array.isArray(saved) ?
    saved : [];
  });
  const [startingBalance, setStartingBalance] = useState(() => {
    const saved = readSavedValue(
      'mboa-balance',
      DEFAULT_BALANCE
    );

    return Number.isFinite(saved) && saved >= 0
      ? saved
      : DEFAULT_BALANCE;
  });

  const [theme, setTheme] = useState(() => {
    const saved = readSavedValue('mboa-theme', 'light');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [expenseName, setExpenseName] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [category, setCategory] = useState('Other');

  const [balanceInput, setBalanceInput] = useState(
    String(startingBalance)
  );

  useEffect(() => {
    localStorage.setItem(
      'mboa-expenses',
      JSON.stringify(expenses)
    );
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem(
      'mboa-incomes' ,
      JSON.stringify(incomes)
    );
  }, [incomes]);

  useEffect(() => {
    localStorage.setItem(
      'mboa-balance',
      JSON.stringify(startingBalance)
    );

    setBalanceInput(String(startingBalance));
  }, [startingBalance]);

  useEffect(() => {
    localStorage.setItem(
      'mboa-theme',
      JSON.stringify(theme)
    );

    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const handleSignUp = (event) => {
    event.preventDefault();

    const cleanName = userName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      setAuthMessage('Please complete all fields.');
      return;
    }

    if (password.length < 8) {
      setAuthMessage(
        'Your password must contain at least 8 characters.'
      );
      return;
    }

    const savedAccounts = readAccounts();

    const accountExists = savedAccounts.some(
      (account) => account.email === cleanEmail
    );

    if (accountExists) {
      setAuthMessage(
        'An account with this email already exists.'
      );
      return;
    }

    const newAccount = {
      name: cleanName,
      email: cleanEmail,
      password,
    };

    try {
      localStorage.setItem(
        ACCOUNTS_KEY,
        JSON.stringify([...savedAccounts, newAccount])
      );

      localStorage.setItem(
        LOGGED_IN_USER_KEY,
        cleanName
      );

      localStorage.setItem(
        LOGGED_IN_EMAIL_KEY,
        cleanEmail
      );
    } catch {
      setAuthMessage(
        'Unable to save your account in this browser.'
      );
      return;
    }

    setUserName(cleanName);
    setEmail(cleanEmail);
    setPassword('');
    setAuthMessage('');
    setScreen('dashboard');
  };

  const handleLogin = (event) => {
    event.preventDefault();

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setAuthMessage(
        'Please enter your email and password.'
      );
      return;
    }

    const savedAccounts = readAccounts();

    const matchingAccount = savedAccounts.find(
      (account) =>
        account.email === cleanEmail &&
        account.password === password
    );

    if (!matchingAccount) {
      setAuthMessage('Incorrect email or password.');
      return;
    }

    if (rememberMe) {
      try {
        localStorage.setItem(
          LOGGED_IN_USER_KEY,
          matchingAccount.name
        );

        localStorage.setItem(
          LOGGED_IN_EMAIL_KEY,
          matchingAccount.email
        );
      } catch {
        setAuthMessage(
          'Unable to remember your session in this browser.'
        );
        return;
      }
    } else {
      localStorage.removeItem(LOGGED_IN_USER_KEY);
      localStorage.removeItem(LOGGED_IN_EMAIL_KEY);
    }

    setUserName(matchingAccount.name);
    setEmail(matchingAccount.email);
    setPassword('');
    setAuthMessage('');
    setScreen('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem(LOGGED_IN_USER_KEY);
    localStorage.removeItem(LOGGED_IN_EMAIL_KEY);

    setUserName('');
    setPassword('');
    setAuthMessage('');
    setRememberMe(false);
    setScreen('login');
  };

  const handleDeleteAccount = () => {
    const confirmed = window.confirm(
      'Delete your MboaMoney demo account? This will remove the account and reset your expenses and balance to 50,000 FCFA. This action cannot be undone.'
    );

    if (!confirmed) {
      return;
    }

    const savedAccounts = readAccounts();
    const cleanEmail = email.trim().toLowerCase();

    const accountToDelete = cleanEmail
      ? savedAccounts.find(
          (account) => account.email === cleanEmail
        )
      : savedAccounts.find(
          (account) => account.name === userName
        );

    if (!accountToDelete) {
      setAuthMessage(
        'We could not find the account to delete. Please log out and log in again, then try once more.'
      );
      return;
    }

    const remainingAccounts = savedAccounts.filter(
      (account) =>
        account.email !== accountToDelete.email
    );

    try {
      localStorage.setItem(
        ACCOUNTS_KEY,
        JSON.stringify(remainingAccounts)
      );

      localStorage.removeItem(LOGGED_IN_USER_KEY);
      localStorage.removeItem(LOGGED_IN_EMAIL_KEY);

      localStorage.setItem(
        'mboa-expenses',
        JSON.stringify([])
      );

      localStorage.setItem(
        'mboa-balance',
        JSON.stringify(DEFAULT_BALANCE)
      );
    } catch {
      setAuthMessage(
        'Unable to delete the account in this browser. Please try again.'
      );
      return;
    }

    setExpenses([]);
    setStartingBalance(DEFAULT_BALANCE);
    setBalanceInput(String(DEFAULT_BALANCE));

    setExpenseName('');
    setExpenseAmount('');
    setCategory('Other');

    setUserName('');
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setRememberMe(false);

    setAuthMessage(
      'Your account was deleted. You can now create a new account.'
    );

    setScreen('signup');
  };

  const totalSpent = expenses.reduce(
    (total, expense) => total + expense.amount,
    0
  );

  const totalIncome = incomes.reduce(
  (total, income) => total + Number(income.amount),
  0
);

const totalAvailable = startingBalance + totalIncome;

  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const monthlyExpenses = expenses.filter((expense) => {
    const expenseDate = new Date(expense.date);

    return (
      expenseDate.getMonth() === currentMonth &&
      expenseDate.getFullYear() === currentYear
    );
  });

  const monthlyTotal = monthlyExpenses.reduce(
    (total, expense) => total + expense.amount,
    0
  );

  const categoryTotals = expenses.reduce(
    (totals, expense) => {
      totals[expense.category] =
        (totals[expense.category] || 0) +
        expense.amount;

      return totals;
    },
    {}
  );

 const remainingBalance = totalAvailable - totalSpent;

const spendingPercentage =
  totalAvailable > 0
    ? (totalSpent / totalAvailable) * 100
    : 0;

  const addExpense = (event) => {
    event.preventDefault();

    const amount = Number(expenseAmount);
    const name = expenseName.trim();

    if (!name || !Number.isFinite(amount) || amount <= 0) {
      return;
    }

    setExpenses((previousExpenses) => [
      ...previousExpenses,
      {
        id: `${Date.now()}-${Math.random()}`,
        name,
        amount,
        category,
        date: new Date().toISOString().split('T')[0],
      },
    ]);

    setExpenseName('');
    setExpenseAmount('');
  };

  const deleteExpense = (id) => {
    setExpenses((previousExpenses) =>
      previousExpenses.filter(
        (expense) => expense.id !== id
      )
    );
  };

  const saveBalance = (event) => {
    event.preventDefault();

    const amount = Number(balanceInput);

    if (!Number.isFinite(amount) || amount < 0) {
      return;
    }

    setStartingBalance(amount);
  };

  let advice =
    'Record your expenses to understand your spending habits.';

  if (remainingBalance < 0) {
    advice =
      'Your recorded spending exceeds your starting balance. Review your expenses.';
  } else if (startingBalance === 0) {
    advice =
      'Set a starting balance to get more useful spending insights.';
  } else if (spendingPercentage >= 80) {
    advice =
      'Caution: you have used at least 80% of your starting money. Review upcoming purchases.';
  } else if (spendingPercentage >= 50) {
    advice =
      'You have spent at least half your starting money. Plan your remaining spending carefully.';
  } else if (totalSpent > 0) {
    advice =
      'Your spending is being tracked. Keep recording expenses to stay aware.';
  }

  if (screen === 'signup') {
    return (
      <main className="app auth-page" data-theme={theme}>
        <header className="topbar">
          <div className="brand">
            Mboa<span>Money</span>
          </div>

          <button
            type="button"
            className="theme-button"
            onClick={() =>
              setTheme((current) =>
                current === 'light' ? 'dark' : 'light'
              )
            }
          >
            {theme === 'light' ? 'Dark mode' : 'Light mode'}
          </button>
          
        </header>

        <section className="auth-card">
          <p className="eyebrow">CREATE YOUR ACCOUNT</p>

          <h1>Start managing your money.</h1>

          <p>
            Create an account to begin tracking your spending.
          </p>

          <form onSubmit={handleSignUp}>
            <label htmlFor="signup-name">Full name</label>

            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              value={userName}
              onChange={(event) =>
                setUserName(event.target.value)
              }
              required
            />

            <label htmlFor="signup-email">
              Email address
            </label>

            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              required
            />

            <label htmlFor="signup-password">Password</label>

            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              minLength={8}
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              required
            />

            <label>
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(event) =>
                  setShowPassword(event.target.checked)
                }
              />
              Show password
            </label>

            <label>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) =>
                  setRememberMe(event.target.checked)
                }
              />
              Remember me on this device
            </label>

            {authMessage && (
              <p className="auth-message" role="alert">
                {authMessage}
              </p>
            )}

            <button type="submit" className="add-button">
              Create account
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => {
                setAuthMessage('');
                setPassword('');
                setScreen('login');
              }}
            >
              Log in
            </button>
          </p>
        </section>
      </main>
    );
  }

  if (screen === 'login') {
    return (
      <main className="app auth-page" data-theme={theme}>
        <header className="topbar">
          <div className="brand">
            Mboa<span>Money</span>
          </div>

          <button
            type="button"
            className="theme-button"
            onClick={() =>
              setTheme((current) =>
                current === 'light' ? 'dark' : 'light'
              )
            }
          >
            {theme === 'light' ? 'Dark mode' : 'Light mode'}
          </button>
        </header>

        <section className="auth-card">
          <p className="eyebrow">WELCOME BACK</p>

          <h1>Log in to MboaMoney.</h1>

          <p>Continue managing your money.</p>

          <form onSubmit={handleLogin}>
            <label htmlFor="login-email">
              Email address
            </label>

            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              required
            />

            <label htmlFor="login-password">Password</label>

            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              required
            />

            <label>
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(event) =>
                  setShowPassword(event.target.checked)
                }
              />
              Show password
            </label>

            <label>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) =>
                  setRememberMe(event.target.checked)
                }
              />
              Remember me on this device
            </label>

            {authMessage && (
              <p className="auth-message" role="alert">
                {authMessage}
              </p>
            )}

            <button type="submit" className="add-button">
              Log in
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account?{' '}
            <button
              type="button"
              onClick={() => {
                setAuthMessage('');
                setPassword('');
                setScreen('signup');
              }}
            >
              Sign up
            </button>
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="app" data-theme={theme}>
      <header className="topbar">
        <div className="brand">
          Mboa<span>Money</span>
        </div>

        <div className="header-actions">
          <span className="tagline">
            Your money. Your decisions.
          </span>

          <button
            type="button"
            className="theme-button"
            onClick={() =>
              setTheme((current) =>
                current === 'light' ? 'dark' : 'light'
              )
            }
          >
            {theme === 'light' ? 'Dark mode' : 'Light mode'}
          </button>

          <button
            type="button"
            className="theme-button"
            onClick={handleLogout}
          >
            Log out
          </button>

          <button
            type="button"
            className="theme-button"
            onClick={handleDeleteAccount}
          >
            Delete my account
          </button>
        </div>
      </header>

      <section className="welcome">
        <p className="eyebrow">PERSONAL FINANCE DASHBOARD</p>

        <h1>Welcome back, {userName}!</h1>

        <p>Let's proceed from where you ended.</p>

        <p>
          Track what you spend and understand what remains.
        </p>
      </section>

      <IncomeSection
  title="Income Management"
  incomes={incomes}
  setIncomes={setIncomes}
/>

      <section className="summary">
        <article className="money-card balance-card">
          <p>Money remaining</p>

          <h2>
            {remainingBalance.toLocaleString()} FCFA
          </h2>

        <span>
  Total available: {totalAvailable.toLocaleString()} FCFA
      </span>
        </article>

        <article className="money-card">
          <p>Total spent</p>

          <h2>{totalSpent.toLocaleString()} FCFA</h2>

          <span>
            {expenses.length} recorded expense(s)
          </span>
        </article>

        <article className="money-card">
          <p>Spent This Month</p>

          <h2>{monthlyTotal.toLocaleString()} FCFA</h2>

          <span>
            {monthlyExpenses.length} expense(s) this month
          </span>
        </article>

        <article className="money-card">
          <p>Starting balance</p>

          <h2>
            {startingBalance.toLocaleString()} FCFA
          </h2>

          <span>Your available starting budget</span>
        </article>
      </section>

      <section className="coach">
        <p className="eyebrow">YOUR SPENDING COACH</p>

        <h2>
          {remainingBalance < 0 || spendingPercentage >= 80
            ? 'Time to review your spending'
            : 'Your money, at a glance'}
        </h2>

        <p>{advice}</p>

        <div
          className="progress-track"
          role="progressbar"
          aria-label="Percentage of starting money spent"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(
            100,
            Math.max(0, spendingPercentage)
          )}
        >
          <div
            className="progress-fill"
            style={{
              width: `${Math.min(
                100,
                Math.max(0, spendingPercentage)
              )}%`,
            }}
          />
        </div>

        <p className="progress-label">
         {spendingPercentage.toFixed(1)}% of available money spent
          spent
        </p>
      </section>

      <section className="panel category-panel">
        <h2>Where your money goes</h2>

        <p className="section-description">
          See how your spending is distributed.
        </p>

        {Object.keys(categoryTotals).length === 0 ? (
          <p>
            No spending categories yet. Add an expense to get
            started.
          </p>
        ) : (
          Object.entries(categoryTotals).map(
            ([name, amount]) => (
              <div className="category-row" key={name}>
                <div className="category-heading">
                  <strong>{name}</strong>

                  <span>
                    {amount.toLocaleString()} FCFA
                  </span>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${
                        totalSpent > 0
                          ? (amount / totalSpent) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>

                <p className="category-percentage">
                  {totalSpent > 0
                    ? ((amount / totalSpent) * 100).toFixed(1)
                    : '0.0'}
                  % of your spending
                </p>
              </div>
            )
          )
        )}
      </section>

      <div className="content-grid">
        <section className="panel">
          <h2>Record an expense</h2>

          <p className="section-description">
            Every entry updates your balance automatically.
          </p>

          <form onSubmit={addExpense}>
            <label htmlFor="expense-name">
              What did you spend on?
            </label>

            <input
              id="expense-name"
              type="text"
              placeholder="e.g. Transport"
              value={expenseName}
              onChange={(event) =>
                setExpenseName(event.target.value)
              }
              required
            />

            <label htmlFor="expense-amount">
              Amount (FCFA)
            </label>

            <input
              id="expense-amount"
              type="number"
              min="1"
              step="1"
              placeholder="e.g. 2000"
              value={expenseAmount}
              onChange={(event) =>
                setExpenseAmount(event.target.value)
              }
              required
            />

            <label htmlFor="expense-category">
              Category
            </label>

            <select
              id="expense-category"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value)
              }
            >
              <option>Food</option>
              <option>Transport</option>
              <option>Data and airtime</option>
              <option>Education</option>
              <option>Business</option>
              <option>Other</option>
            </select>

            <button type="submit" className="add-button">
              Add expense
            </button>
          </form>
        </section>

        <section className="panel">
          <h2>Expense history</h2>

          <p className="section-description">
            See where your money goes.
          </p>

          {expenses.length === 0 ? (
            <div className="empty-state">
              <h3>No expenses yet</h3>

              <p>
                Your recorded expenses will appear here.
              </p>
            </div>
          ) : (
            <ul className="expense-list">
              {expenses.map((expense) => (
                <li
                  key={expense.id}
                  className="expense-item"
                >
                  <div className="expense-details">
                    <strong>{expense.name}</strong>

                    <span>{expense.category}</span>
                    <span>{expense.date}</span>
                  </div>

                  <div className="expense-actions">
                    <strong>
                      {expense.amount.toLocaleString()} FCFA
                    </strong>

                    <button
                      type="button"
                      className="delete-button"
                      onClick={() =>
                        deleteExpense(expense.id)
                      }
                      aria-label={`Delete ${expense.name}`}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

 
<section className="balance-settings">
  <div className="balance-settings-info">
    <span className="balance-settings-label">ACCOUNT SETTINGS</span>
    <h2>Starting Balance</h2>
    <p>
      Set the initial amount of money you had before tracking your expenses.
    </p>
  </div>

  <form onSubmit={saveBalance} className="balance-settings-form">
    <label htmlFor="starting-balance">Amount (FCFA)</label>

    <div className="balance-input-group">
      <input
        id="starting-balance"
        type="number"
        min="0"
        step="1"
        value={balanceInput}
        onChange={(event) => setBalanceInput(event.target.value)}
        required
      />

      <button type="submit" className="add-button">
        Save changes
      </button>
    </div>
  </form>
</section>


      <footer>MboaMoney — make every FCFA count.</footer>
    </main>
  );
}

export default App;