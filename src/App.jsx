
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

    return 'home';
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
    const saved = readSavedValue('mboa-incomes', []);
    return Array.isArray(saved) ? saved : [];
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
  const [purchaseName, setPurchaseName] = useState('');
  const [purchaseAmount, setPurchaseAmount] = useState('');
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
      'mboa-incomes',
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
    setScreen('home');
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
        'mboa-incomes',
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
    setIncomes([]);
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

  const weeklySpending = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));

    const dateString = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');

    const dailyTotal = expenses
      .filter((expense) => expense.date === dateString)
      .reduce((total, expense) => total + Number(expense.amount), 0);

    return {
      date: dateString,
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      amount: dailyTotal,
    };
  });

  const weeklyTotal = weeklySpending.reduce(
    (total, day) => total + day.amount,
    0
  );

  const highestSpending = Math.max(
    ...weeklySpending.map((day) => day.amount),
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

  const purchaseCost = Number(purchaseAmount);
  const projectedBalance = remainingBalance - purchaseCost;
  const canAfford = purchaseCost > 0 && projectedBalance >= 0;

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

  if (screen === 'home') {
    return (
      <main className="app landing-page" data-theme={theme}>
        <header className="landing-nav">
          <a className="brand landing-brand" href="#top" aria-label="MboaMoney home">
            Mboa<span>Money</span>
          </a>

          <nav className="landing-links" aria-label="Main navigation">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <a href="#about">About</a>
          </nav>

          <div className="landing-nav-actions">
            <button
              type="button"
              className="nav-login"
              onClick={() => {
                setAuthMessage('');
                setPassword('');
                setScreen('login');
              }}
            >
              Log in
            </button>
            <button
              type="button"
              className="landing-cta landing-cta-small"
              onClick={() => {
                setAuthMessage('');
                setPassword('');
                setScreen('signup');
              }}
            >
              Get started
            </button>
          </div>
        </header>

        <section className="landing-hero" id="top">
          <div className="hero-copy">
            <span className="hero-kicker">
              PERSONAL FINANCE, MADE CLEAR
            </span>
            <h1>
              Your money has a plan.
              <span> Now you can too.</span>
            </h1>
            <p className="hero-description">
              Take control of your income, track your spending,
              and make more confident decisions with every FCFA.
              A clearer picture of your money starts here.
            </p>

            <div className="hero-actions">
              <button
                type="button"
                className="landing-cta"
                onClick={() => {
                  setAuthMessage('');
                  setPassword('');
                  setScreen('signup');
                }}
              >
                Start managing your money
                <span aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                className="hero-secondary"
                onClick={() => {
                  setAuthMessage('');
                  setPassword('');
                  setScreen('login');
                }}
              >
                I already have an account
              </button>
            </div>

            <div className="hero-proof">
              <span className="proof-dot" />
              <span>Simple money tracking, built around your everyday life.</span>
            </div>
          </div>

          <div className="hero-visual" aria-label="Illustration of a personal finance dashboard">
            <div className="visual-orbit orbit-one" />
            <div className="visual-orbit orbit-two" />
            <div className="floating-coin coin-one">FCFA</div>
            <div className="floating-coin coin-two">+</div>
            <div className="floating-coin coin-three">↗</div>

            <div className="hero-dashboard-card">
              <div className="mock-card-top">
                <div>
                  <span className="mock-label">AVAILABLE BALANCE</span>
                  <strong>•••••• FCFA</strong>
                </div>
                <span className="mock-status">Money in view</span>
              </div>

              <div className="mock-chart-heading">
                <span>Spending overview</span>
                <span>Last 7 days</span>
              </div>

              <div className="mock-bars" aria-hidden="true">
                <i style={{ height: '38%' }} />
                <i style={{ height: '62%' }} />
                <i style={{ height: '48%' }} />
                <i style={{ height: '82%' }} />
                <i style={{ height: '55%' }} />
                <i style={{ height: '70%' }} />
                <i style={{ height: '43%' }} />
              </div>

              <div className="mock-card-bottom">
                <div>
                  <span className="mock-label">YOUR MONEY</span>
                  <strong>More clarity. Better choices.</strong>
                </div>
                <span className="mock-check">✓</span>
              </div>
            </div>

            <div className="floating-note note-income">
              <span className="note-icon">+</span>
              <span><small>Income tracked</small><strong>Stay organised</strong></span>
            </div>
            <div className="floating-note note-spending">
              <span className="note-icon note-icon-green">↗</span>
              <span><small>Spending insights</small><strong>Know where it goes</strong></span>
            </div>
          </div>
        </section>

        <section className="landing-trust-strip">
          <span>ONE PLACE FOR YOUR</span>
          <strong>Income</strong>
          <i />
          <strong>Expenses</strong>
          <i />
          <strong>Money goals</strong>
          <i />
          <strong>Everyday decisions</strong>
        </section>

        <section className="landing-section features-section" id="features">
          <div className="section-intro">
            <span className="section-kicker">A CLEARER VIEW OF YOUR MONEY</span>
            <h2>Small money decisions add up.</h2>
            <p>
              MboaMoney gives you practical tools to understand
              what comes in, what goes out, and what you can do next.
            </p>
          </div>

          <div className="feature-grid">
            <article className="feature-card">
              <span className="feature-symbol symbol-blue">↘</span>
              <h3>Track your spending</h3>
              <p>Record everyday expenses and see where your money is going.</p>
            </article>
            <article className="feature-card">
              <span className="feature-symbol symbol-green">＋</span>
              <h3>Manage your income</h3>
              <p>Keep your income records together with your expenses.</p>
            </article>
            <article className="feature-card">
              <span className="feature-symbol symbol-gold">◷</span>
              <h3>Understand your habits</h3>
              <p>Use weekly summaries and category breakdowns to spot patterns.</p>
            </article>
            <article className="feature-card">
              <span className="feature-symbol symbol-purple">✓</span>
              <h3>Make informed choices</h3>
              <p>Check how a planned purchase could affect your available money.</p>
            </article>
          </div>
        </section>

        <section className="landing-decision-section" id="how-it-works">
          <div className="decision-copy">
            <span className="section-kicker">THINK BEFORE YOU SPEND</span>
            <h2>Can I afford this?</h2>
            <p>
              Before making a purchase, compare its cost with your
              remaining balance. MboaMoney helps you see the possible
              impact before you decide.
            </p>
            <button
              type="button"
              className="landing-cta"
              onClick={() => {
                setAuthMessage('');
                setPassword('');
                setScreen('signup');
              }}
            >
              Try MboaMoney
              <span aria-hidden="true">→</span>
            </button>
          </div>

          <div className="decision-preview">
            <div className="preview-topline">
              <span>PLANNED PURCHASE</span>
              <span className="preview-pill">Example</span>
            </div>
            <strong className="preview-item">A purchase you are considering</strong>
            <div className="preview-cost">
              <span>Purchase cost</span>
              <strong>15,000 FCFA</strong>
            </div>
            <div className="preview-divider" />
            <div className="preview-cost">
              <span>Projected balance</span>
              <strong className="preview-positive">Your balance, recalculated</strong>
            </div>
            <p className="preview-disclaimer">
              Your own figures are used inside your account.
            </p>
          </div>
        </section>

        <section className="landing-section steps-section" id="about">
          <div className="section-intro">
            <span className="section-kicker">GET STARTED IN MINUTES</span>
            <h2>Money management without the clutter.</h2>
          </div>
          <div className="steps-grid">
            <article><span>01</span><h3>Create your account</h3><p>Set up your personal MboaMoney space.</p></article>
            <article><span>02</span><h3>Record your money</h3><p>Add your starting balance, income and expenses.</p></article>
            <article><span>03</span><h3>Make informed decisions</h3><p>Review your summaries before planning your next move.</p></article>
          </div>
        </section>

        <section className="landing-final-cta">
          <div>
            <span className="section-kicker">MAKE EVERY FCFA COUNT</span>
            <h2>Start seeing your money more clearly.</h2>
            <p>Build better awareness of your finances, one entry at a time.</p>
          </div>
          <button
            type="button"
            className="landing-cta landing-cta-light"
            onClick={() => {
              setAuthMessage('');
              setPassword('');
              setScreen('signup');
            }}
          >
            Create your account <span aria-hidden="true">→</span>
          </button>
        </section>

        <footer className="landing-footer">
          <a className="brand" href="#top">Mboa<span>Money</span></a>
          <span>Make every FCFA count.</span>
          <span>© {new Date().getFullYear()} MboaMoney</span>
        </footer>
      </main>
    );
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
        </p>
      </section>

      <section className="affordability-panel">
        <div className="affordability-copy">
          <span className="section-kicker">SMARTER SPENDING DECISIONS</span>
          <h2>Can I afford this?</h2>
          <p>
            Enter a planned purchase to estimate what your balance
            would look like if you made it. This is a planning tool,
            not a payment or purchase approval.
          </p>
        </div>

        <div className="affordability-tool">
          <form
            className="affordability-form"
            onSubmit={(event) => event.preventDefault()}
          >
            <label htmlFor="purchase-name">What are you planning to buy?</label>
            <input
              id="purchase-name"
              type="text"
              placeholder="e.g. School supplies"
              value={purchaseName}
              onChange={(event) => setPurchaseName(event.target.value)}
            />

            <label htmlFor="purchase-amount">How much will it cost? (FCFA)</label>
            <input
              id="purchase-amount"
              type="number"
              min="1"
              step="1"
              placeholder="e.g. 15000"
              value={purchaseAmount}
              onChange={(event) => setPurchaseAmount(event.target.value)}
            />
          </form>

          {purchaseAmount !== '' && purchaseCost > 0 ? (
            <div className={`affordability-result ${canAfford ? 'result-yes' : 'result-no'}`}>
              <span className="result-status">
                {canAfford ? 'Within your current balance' : 'This is above your current balance'}
              </span>
              <strong>
                {projectedBalance.toLocaleString()} FCFA
              </strong>
              <span className="result-caption">Estimated balance after this purchase</span>
              <p>
                {canAfford
                  ? `You would have ${projectedBalance.toLocaleString()} FCFA remaining. Consider your upcoming needs before deciding.`
                  : `You would be short by ${Math.abs(projectedBalance).toLocaleString()} FCFA based on the figures currently recorded.`}
              </p>
            </div>
          ) : (
            <div className="affordability-empty">
              <span className="empty-result-icon">?</span>
              <p>Enter a purchase amount to see its estimated impact on your balance.</p>
            </div>
          )}
        </div>
      </section>

      <section className="panel weekly-chart-panel">
        <h2>Weekly Spending</h2>

        <p className="section-description">
          Your spending over the last 7 days.
        </p>

        <div className="weekly-chart-summary">
          <div>
            <span>Total spent this week</span>
            <strong>{weeklyTotal.toLocaleString()} FCFA</strong>
          </div>
        </div>

        <div className="weekly-chart">
          {weeklySpending.map((day) => {
            const barHeight =
              highestSpending > 0
                ? (day.amount / highestSpending) * 100
                : 0;

            return (
              <div className="weekly-chart-column" key={day.date}>
                <span className="weekly-chart-amount">
                  {day.amount > 0
                    ? day.amount.toLocaleString()
                    : ''}
                </span>

                <div className="weekly-chart-bar-track">
                  <div
                    className="weekly-chart-bar-fill"
                    style={{ height: `${barHeight}%` }}
                  />
                </div>

                <span className="weekly-chart-day">{day.day}</span>
              </div>
            );
          })}
        </div>

        {weeklyTotal === 0 && (
          <p className="section-description">
            No expenses recorded in the last 7 days.
          </p>
        )}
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
              <option>Feeding</option>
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

      <footer>
        <b>MboaMoney — Make every FCFA count.</b>
      </footer>
    </main>
  );
}

export default App;
