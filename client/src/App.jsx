
import { useState } from "react";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [payments, setPayments] = useState([
    {
      id: 1,
      semester: "Semester 1",
      amount: 40000,
      date: "10 Aug 2026",
      method: "Online",
    },
    {
      id: 2,
      semester: "Semester 2",
      amount: 40000,
      date: "15 Nov 2026",
      method: "Online",
    },
  ]);

  const [newPayment, setNewPayment] = useState({
    semester: "Semester 3",
    amount: "",
    date: "",
    method: "Online",
  });

  const totalFees = 120000;
  const totalPaid = payments.reduce(
    (sum, payment) => sum + payment.amount,
    0
  );
  const pendingFees = Math.max(totalFees - totalPaid, 0);
  const progress = Math.min((totalPaid / totalFees) * 100, 100);

  const menuItems = [
    "Dashboard",
    "My Fees",
    "Scholarships",
    "Deadlines",
    "Expenses",
  ];

  const handleAddPayment = (e) => {
    e.preventDefault();

    const amount = Number(newPayment.amount);

    if (
      !amount ||
      amount <= 0 ||
      amount > pendingFees ||
      !newPayment.date
    ) {
      alert("Please enter a valid payment amount and date.");
      return;
    }

    const payment = {
      id: Date.now(),
      ...newPayment,
      amount,
      date: new Date(newPayment.date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    setPayments([...payments, payment]);
    setNewPayment({
      semester: "Semester 3",
      amount: "",
      date: "",
      method: "Online",
    });
    setShowPaymentForm(false);
  };

  const formatCurrency = (amount) =>
    "₹" + amount.toLocaleString("en-IN");

  return (
    <div className="app">
      <aside className="sidebar">
        <h2 className="logo">
          Fee<span>Wise</span>
        </h2>

        <p className="menu-title">MENU</p>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item}
              className={activePage === item ? "active" : ""}
              onClick={() => setActivePage(item)}
            >
              {item === "Dashboard" && "▦ "}
              {item === "My Fees" && "▤ "}
              {item === "Scholarships" && "🎓 "}
              {item === "Deadlines" && "◷ "}
              {item === "Expenses" && "▥ "}
              {item}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <a href="#" onClick={(e) => e.preventDefault()}>
            ⚙ Settings
          </a>
          <a href="#" onClick={(e) => e.preventDefault()}>
            ↪ Logout
          </a>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="welcome">Welcome back,</p>
            <h2>{activePage}</h2>
          </div>

          <div className="profile">
            <div className="avatar">S</div>
            <span>Student</span>
          </div>
        </header>

        {activePage === "Dashboard" && (
          <>
            <section className="intro">
              <div>
                <h1>Your finances, simplified.</h1>
                <p>
                  Track your fees, scholarships and expenses in one place.
                </p>
              </div>
              <button
                className="primary-btn"
                onClick={() => {
                  setActivePage("My Fees");
                  setShowPaymentForm(true);
                }}
              >
                + Add Payment
              </button>
            </section>

            <section className="stats">
              <div className="stat-card">
                <p>Total College Fees</p>
                <h2>{formatCurrency(totalFees)}</h2>
                <span>Current academic year</span>
              </div>

              <div className="stat-card">
                <p>Total Amount Paid</p>
                <h2>{formatCurrency(totalPaid)}</h2>
                <span className="green">
                  {progress.toFixed(1)}% completed
                </span>
              </div>

              <div className="stat-card">
                <p>Pending Fees</p>
                <h2>{formatCurrency(pendingFees)}</h2>
                <span className="orange">Remaining amount</span>
              </div>

              <div className="stat-card">
                <p>Scholarships</p>
                <h2>08</h2>
                <span>Available opportunities</span>
              </div>
            </section>

            <section className="content-grid">
              <div className="panel">
                <h3>Fee Overview</h3>
                <p className="muted">Your fee payment progress</p>

                <div className="progress-info">
                  <strong>{formatCurrency(totalPaid)} paid</strong>
                  <span>{formatCurrency(totalFees)} total</span>
                </div>

                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>

                <div className="legend">
                  <span>● Paid</span>
                  <span>● Pending</span>
                </div>
              </div>

              <div className="panel">
                <h3>Upcoming Deadlines</h3>
                <p className="muted">Keep track of important dates</p>

                <div className="deadline">
                  <div>
                    <strong>Semester Fee</strong>
                    <p>Remaining installment</p>
                  </div>
                  <span className="date">15 Jan</span>
                </div>

                <div className="deadline">
                  <div>
                    <strong>Scholarship Application</strong>
                    <p>Application submission</p>
                  </div>
                  <span className="date">25 Jan</span>
                </div>
              </div>
            </section>

            <section className="panel activity">
              <h3>Recent Transactions</h3>
              <p className="muted">Your latest recorded payments</p>

              {payments.slice(-3).reverse().map((payment) => (
                <div className="transaction" key={payment.id}>
                  <div>
                    <strong>{payment.semester} Fee</strong>
                    <p>{payment.date}</p>
                  </div>
                  <strong>{formatCurrency(payment.amount)}</strong>
                  <span className="status">Paid</span>
                </div>
              ))}
            </section>
          </>
        )}

        {activePage === "My Fees" && (
          <>
            <section className="intro">
              <div>
                <h1>Manage your college fees.</h1>
                <p>
                  Monitor payments, installments and your remaining balance.
                </p>
              </div>

              <button
                className="primary-btn"
                onClick={() => setShowPaymentForm(!showPaymentForm)}
              >
                + Add Payment
              </button>
            </section>

            <section className="stats">
              <div className="stat-card">
                <p>Total Fees</p>
                <h2>{formatCurrency(totalFees)}</h2>
                <span>Academic year 2026–27</span>
              </div>

              <div className="stat-card">
                <p>Amount Paid</p>
                <h2>{formatCurrency(totalPaid)}</h2>
                <span className="green">Successfully recorded</span>
              </div>

              <div className="stat-card">
                <p>Pending Amount</p>
                <h2>{formatCurrency(pendingFees)}</h2>
                <span className="orange">Yet to be paid</span>
              </div>
            </section>

            {showPaymentForm && (
              <section className="panel payment-form">
                <h3>Record a Payment</h3>
                <p className="muted">
                  Enter the details of your college fee payment.
                </p>

                <form onSubmit={handleAddPayment}>
                  <label>Semester</label>
                  <select
                    value={newPayment.semester}
                    onChange={(e) =>
                      setNewPayment({
                        ...newPayment,
                        semester: e.target.value,
                      })
                    }
                  >
                    <option>Semester 1</option>
                    <option>Semester 2</option>
                    <option>Semester 3</option>
                    <option>Semester 4</option>
                    <option>Semester 5</option>
                    <option>Semester 6</option>
                    <option>Semester 7</option>
                    <option>Semester 8</option>
                  </select>

                  <label>Amount (₹)</label>
                  <input
                    type="number"
                    min="1"
                    max={pendingFees}
                    placeholder="Enter payment amount"
                    value={newPayment.amount}
                    onChange={(e) =>
                      setNewPayment({
                        ...newPayment,
                        amount: e.target.value,
                      })
                    }
                    required
                  />

                  <label>Payment Date</label>
                  <input
                    type="date"
                    value={newPayment.date}
                    onChange={(e) =>
                      setNewPayment({
                        ...newPayment,
                        date: e.target.value,
                      })
                    }
                    required
                  />

                  <label>Payment Method</label>
                  <select
                    value={newPayment.method}
                    onChange={(e) =>
                      setNewPayment({
                        ...newPayment,
                        method: e.target.value,
                      })
                    }
                  >
                    <option>Online</option>
                    <option>Bank Transfer</option>
                    <option>Cash</option>
                    <option>UPI</option>
                  </select>

                  <div className="form-actions">
                    <button type="submit" className="primary-btn">
                      Save Payment
                    </button>
                    <button
                      type="button"
                      className="cancel-btn"
                      onClick={() => setShowPaymentForm(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </section>
            )}

            <section className="panel fee-overview">
              <h3>Payment Progress</h3>
              <p className="muted">
                Your total fee payment completion
              </p>

              <div className="progress-info">
                <strong>{formatCurrency(totalPaid)} paid</strong>
                <span>{formatCurrency(pendingFees)} pending</span>
              </div>

              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>

              <div className="legend">
                <span>● Paid</span>
                <span>● Pending</span>
              </div>
            </section>

            <section className="panel activity">
              <h3>Payment History</h3>
              <p className="muted">
                All your recorded college fee payments
              </p>

              {payments.length === 0 ? (
                <p className="muted">No payments recorded yet.</p>
              ) : (
                <div className="payment-table">
                  <div className="payment-table-header">
                    <span>Semester</span>
                    <span>Date</span>
                    <span>Method</span>
                    <span>Amount</span>
                    <span>Status</span>
                  </div>

                  {payments.map((payment) => (
                    <div className="payment-table-row" key={payment.id}>
                      <strong>{payment.semester}</strong>
                      <span>{payment.date}</span>
                      <span>{payment.method}</span>
                      <strong>{formatCurrency(payment.amount)}</strong>
                      <span className="status">Paid</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {activePage === "Scholarships" && (
          <section className="panel page-placeholder">
            <h2>Scholarships</h2>
            <p className="muted">
              Discover financial support for your education.
            </p>
            <p>Explore scholarships and track your applications.</p>
          </section>
        )}

        {activePage === "Deadlines" && (
          <section className="panel page-placeholder">
            <h2>Deadlines</h2>
            <p className="muted">
              Never miss an important deadline.
            </p>
            <p>Track upcoming fee payments and scholarship dates.</p>
          </section>
        )}

        {activePage === "Expenses" && (
          <section className="panel page-placeholder">
            <h2>Expenses</h2>
            <p className="muted">
              Keep track of your educational expenses.
            </p>
            <p>Manage books, travel, accommodation and other costs.</p>
          </section>
        )}

        <footer>
          © 2026 FeeWise. Your Education. Your Finances. Under Control.
        </footer>
      </main>
    </div>
  );
}

export default App;
