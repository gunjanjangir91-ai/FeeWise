
import { useState } from "react";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const menuItems = [
    "Dashboard",
    "My Fees",
    "Scholarships",
    "Deadlines",
    "Expenses"
  ];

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
          <a href="#">⚙ Settings</a>
          <a href="#">↪ Logout</a>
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

        {activePage === "Dashboard" ? (

          <>
            <section className="intro">
              <div>
                <h1>Your finances, simplified.</h1>
                <p>
                  Track your fees, scholarships and expenses in one place.
                </p>
              </div>

              <button className="primary-btn">
                + Add Payment
              </button>
            </section>

            <section className="stats">

              <div className="stat-card">
                <p>Total College Fees</p>
                <h2>₹1,20,000</h2>
                <span>Current academic year</span>
              </div>

              <div className="stat-card">
                <p>Total Amount Paid</p>
                <h2>₹80,000</h2>
                <span className="green">66.7% completed</span>
              </div>

              <div className="stat-card">
                <p>Pending Fees</p>
                <h2>₹40,000</h2>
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
                <p className="muted">
                  Your fee payment progress
                </p>

                <div className="progress-info">
                  <strong>₹80,000 paid</strong>
                  <span>₹1,20,000 total</span>
                </div>

                <div className="progress-bar">
                  <div className="progress-fill"></div>
                </div>

                <div className="legend">
                  <span>● Paid</span>
                  <span>● Pending</span>
                </div>
              </div>

              <div className="panel">
                <h3>Upcoming Deadlines</h3>
                <p className="muted">
                  Keep track of important dates
                </p>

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
              <p className="muted">
                Your latest recorded payments
              </p>

              <div className="transaction">
                <div>
                  <strong>Semester 1 Fee</strong>
                  <p>College fee payment</p>
                </div>
                <strong>₹40,000</strong>
                <span className="status">Paid</span>
              </div>

              <div className="transaction">
                <div>
                  <strong>Semester 2 Fee</strong>
                  <p>College fee payment</p>
                </div>
                <strong>₹40,000</strong>
                <span className="status">Paid</span>
              </div>
            </section>
          </>

        ) : (

          <section className="panel page-placeholder">

            <h2>{activePage}</h2>

            {activePage === "My Fees" && (
              <>
                <p className="muted">
                  Manage your college fees and payment records.
                </p>
                <p>View semester fees, installments and payment history.</p>
              </>
            )}

            {activePage === "Scholarships" && (
              <>
                <p className="muted">
                  Discover financial support for your education.
                </p>
                <p>Explore scholarships and track your applications.</p>
              </>
            )}

            {activePage === "Deadlines" && (
              <>
                <p className="muted">
                  Never miss an important deadline.
                </p>
                <p>Track upcoming fee payments and scholarship dates.</p>
              </>
            )}

            {activePage === "Expenses" && (
              <>
                <p className="muted">
                  Keep track of your educational expenses.
                </p>
                <p>Manage books, travel, accommodation and other costs.</p>
              </>
            )}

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
