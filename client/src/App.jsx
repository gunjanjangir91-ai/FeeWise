
import { useState, useEffect } from "react";
import "./App.css";
import "./Scholarships.css";
import "./Deadlines.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  const [fees, setFees] = useState([]);
  const [payments, setPayments] = useState([]);
  const [scholarships, setScholarships] = useState([]);
  const [savedScholarships, setSavedScholarships] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState("");
  const [expenseSaving, setExpenseSaving] = useState(false);
  const [newExpense, setNewExpense] = useState({
    title: "",
    amount: "",
    category: "Books",
    date: "",
    paymentMethod: "UPI",
    description: "",
  });
  const [scholarshipActionLoading, setScholarshipActionLoading] = useState("");
  const [scholarshipSearch, setScholarshipSearch] = useState("");
  const [scholarshipCategory, setScholarshipCategory] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [newPayment, setNewPayment] = useState({
    semester: "Semester 1",
    amount: "",
    date: "",
    method: "Online",
  });

  // Fetch fee records and payment history from MongoDB
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [
          feesResponse,
          paymentsResponse,
          scholarshipsResponse,
          savedScholarshipsResponse,
          expensesResponse,
        ] = await Promise.all([
          fetch("http://localhost:5000/api/fees"),
          fetch("http://localhost:5000/api/payments"),
          fetch("http://localhost:5000/api/scholarships"),
          fetch("http://localhost:5000/api/student-scholarships"),
          fetch("http://localhost:5000/api/expenses"),
        ]);

        if (!feesResponse.ok) {
          throw new Error("Failed to fetch fee records.");
        }

        if (!paymentsResponse.ok) {
          throw new Error("Failed to fetch payment history.");
        }

        if (!scholarshipsResponse.ok) {
          throw new Error("Failed to fetch scholarships.");
        }

        if (!savedScholarshipsResponse.ok) {
          throw new Error("Failed to fetch your saved scholarships.");
        }

        if (!expensesResponse.ok) {
          throw new Error("Failed to fetch expenses.");
        }

        const feesData = await feesResponse.json();
        const paymentsData = await paymentsResponse.json();
        const scholarshipsData = await scholarshipsResponse.json();
        const savedScholarshipsData = await savedScholarshipsResponse.json();
        const expensesData = await expensesResponse.json();

        setFees(feesData);
        setPayments(paymentsData);
        setScholarships(scholarshipsData);
        setSavedScholarships(savedScholarshipsData);
        setExpenses(expensesData);

        if (feesData.length > 0) {
          setNewPayment((prev) => ({
            ...prev,
            semester: feesData[0].semester,
          }));
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Calculate totals using database records
  const totalFees = fees.reduce(
    (sum, fee) => sum + fee.totalAmount,
    0
  );

  const totalPaid = fees.reduce(
    (sum, fee) => sum + fee.paidAmount,
    0
  );

  const pendingFees = Math.max(totalFees - totalPaid, 0);

  const progress =
    totalFees > 0
      ? Math.min((totalPaid / totalFees) * 100, 100)
      : 0;

  const scholarshipCategories = [
    "All",
    ...new Set(scholarships.map((scholarship) => scholarship.category)),
  ];

  const filteredScholarships = scholarships.filter((scholarship) => {
    const searchText = scholarshipSearch.trim().toLowerCase();
    const matchesSearch =
      scholarship.name.toLowerCase().includes(searchText) ||
      scholarship.provider.toLowerCase().includes(searchText) ||
      scholarship.description.toLowerCase().includes(searchText);

    const matchesCategory =
      scholarshipCategory === "All" ||
      scholarship.category === scholarshipCategory;

    return matchesSearch && matchesCategory;
  });

  const menuItems = [
    "Dashboard",
    "My Fees",
    "Scholarships",
    "Deadlines",
    "Expenses",
  ];

  // Add a payment and save its transaction in MongoDB
  const handleAddPayment = async (e) => {
    e.preventDefault();

    const amount = Number(newPayment.amount);

    const selectedFee = fees.find(
      (fee) => fee.semester === newPayment.semester
    );

    if (!selectedFee) {
      alert("No fee record found for this semester.");
      return;
    }

    const remainingAmount =
      selectedFee.totalAmount - selectedFee.paidAmount;

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > remainingAmount ||
      !newPayment.date
    ) {
      alert("Please enter a valid payment amount and date.");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/payments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          feeId: selectedFee._id,
          amount,
          date: newPayment.date,
          method: newPayment.method,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Failed to save payment."
        );
      }

      // Update the fee balance using the updated database record
      setFees((prevFees) =>
        prevFees.map((fee) =>
          fee._id === selectedFee._id ? data.fee : fee
        )
      );

      // Add the saved database transaction to payment history
      setPayments((prevPayments) => [data.payment, ...prevPayments]);

      setNewPayment({
        semester: selectedFee.semester,
        amount: "",
        date: "",
        method: "Online",
      });

      setShowPaymentForm(false);

      alert("Payment recorded successfully!");
    } catch (err) {
      alert(err.message);
    }
  };


  const resetExpenseForm = () => {
    setNewExpense({
      title: "",
      amount: "",
      category: "Books",
      date: "",
      paymentMethod: "UPI",
      description: "",
    });
    setEditingExpenseId("");
    setShowExpenseForm(false);
  };

  const handleExpenseSubmit = async (e) => {
    e.preventDefault();

    const amount = Number(newExpense.amount);
    if (
      !newExpense.title.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !newExpense.date
    ) {
      alert("Please enter a title, valid amount and date.");
      return;
    }

    setExpenseSaving(true);
    try {
      const url = editingExpenseId
        ? `http://localhost:5000/api/expenses/${editingExpenseId}`
        : "http://localhost:5000/api/expenses";
      const response = await fetch(url, {
        method: editingExpenseId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newExpense,
          title: newExpense.title.trim(),
          amount,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || "Could not save expense.");
      }

      const savedExpense = data.expense || data.updatedExpense || data;

      if (editingExpenseId) {
        setExpenses((prev) =>
          prev.map((expense) =>
            expense._id === editingExpenseId ? savedExpense : expense
          ).sort((a, b) => parseDate(b.date) - parseDate(a.date))
        );
      } else {
        setExpenses((prev) =>
          [savedExpense, ...prev].sort(
            (a, b) => parseDate(b.date) - parseDate(a.date)
          )
        );
      }

      resetExpenseForm();
      alert(editingExpenseId ? "Expense updated successfully!" : "Expense added successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setExpenseSaving(false);
    }
  };

  const handleEditExpense = (expense) => {
    setNewExpense({
      title: expense.title || "",
      amount: String(expense.amount ?? ""),
      category: expense.category || "Books",
      date: String(expense.date).slice(0, 10),
      paymentMethod: expense.paymentMethod || "UPI",
      description: expense.description || "",
    });
    setEditingExpenseId(expense._id);
    setShowExpenseForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteExpense = async (expenseId) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/expenses/${expenseId}`,
        { method: "DELETE" }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || "Could not delete expense.");
      }
      setExpenses((prev) => prev.filter((expense) => expense._id !== expenseId));
    } catch (err) {
      alert(err.message);
    }
  };

  const getSavedRecord = (scholarshipId) =>
    savedScholarships.find((saved) => {
      const savedScholarshipId =
        typeof saved.scholarshipId === "object"
          ? saved.scholarshipId?._id
          : saved.scholarshipId;
      return savedScholarshipId === scholarshipId;
    });

  const handleSaveScholarship = async (scholarshipId) => {
    setScholarshipActionLoading(scholarshipId);
    try {
      const response = await fetch(
        "http://localhost:5000/api/student-scholarships",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ scholarshipId }),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Could not save scholarship.");
      }
      setSavedScholarships((prev) => [
        ...prev.filter(
          (item) => item.scholarshipId?._id !== scholarshipId
        ),
        data.savedScholarship,
      ]);
    } catch (err) {
      alert(err.message);
    } finally {
      setScholarshipActionLoading("");
    }
  };

  const handleScholarshipStatusChange = async (savedId, status) => {
    setScholarshipActionLoading(savedId);
    try {
      const response = await fetch(
        `http://localhost:5000/api/student-scholarships/${savedId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Could not update application status.");
      }
      setSavedScholarships((prev) =>
        prev.map((item) =>
          item._id === savedId ? data.savedScholarship : item
        )
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setScholarshipActionLoading("");
    }
  };

  const handleRemoveScholarship = async (savedId) => {
    if (!window.confirm("Remove this scholarship from your saved list?")) {
      return;
    }

    setScholarshipActionLoading(savedId);
    try {
      const response = await fetch(
        `http://localhost:5000/api/student-scholarships/${savedId}`,
        { method: "DELETE" }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Could not remove scholarship.");
      }
      setSavedScholarships((prev) =>
        prev.filter((item) => item._id !== savedId)
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setScholarshipActionLoading("");
    }
  };

  const formatCurrency = (amount) =>
    "₹" + amount.toLocaleString("en-IN");

  // Parse calendar dates without shifting them because of timezone differences.
  const parseDate = (date) => {
    const datePart = String(date).slice(0, 10);
    const [year, month, day] = datePart.split("-").map(Number);
    return new Date(year, month - 1, day);
  };

  const formatDate = (date) =>
    parseDate(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  // Prepare fee and scholarship deadlines for the Deadlines page.
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const getDaysRemaining = (date) =>
    Math.ceil((parseDate(date) - today) / (1000 * 60 * 60 * 24));

  const deadlineItems = [
    ...fees
      .filter((fee) => fee.totalAmount > fee.paidAmount)
      .map((fee) => {
        const days = getDaysRemaining(fee.dueDate);
        return {
          id: `fee-${fee._id}`,
          title: `${fee.semester} Fee Payment`,
          type: "College Fee",
          date: fee.dueDate,
          amount: fee.totalAmount - fee.paidAmount,
          days,
          status: days < 0 ? "Overdue" : days === 0 ? "Due Today" : days <= 7 ? "Due Soon" : "Upcoming",
        };
      }),
    ...scholarships.map((scholarship) => {
      const days = getDaysRemaining(scholarship.deadline);
      const closed = scholarship.status === "Closed" || days < 0;
      return {
        id: `scholarship-${scholarship._id}`,
        title: scholarship.name,
        type: "Scholarship",
        date: scholarship.deadline,
        amount: scholarship.amount,
        days,
        status: closed ? "Closed" : days === 0 ? "Due Today" : days <= 7 ? "Due Soon" : "Upcoming",
      };
    }),
  ].sort((a, b) => parseDate(a.date) - parseDate(b.date));

  const overdueCount = deadlineItems.filter((item) => item.status === "Overdue").length;
  const dueSoonCount = deadlineItems.filter(
    (item) => ["Due Today", "Due Soon"].includes(item.status)
  ).length;
  const upcomingCount = deadlineItems.filter((item) => item.status === "Upcoming").length;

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

        {loading && (
          <p className="muted">Loading fee records...</p>
        )}

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        {!loading && !error && (
          <>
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
                    <h2>{scholarships.length.toString().padStart(2, "0")}</h2>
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
                    <p className="muted">
                      Keep track of important dates
                    </p>

                    {fees
                      .filter(
                        (fee) =>
                          parseDate(fee.dueDate) >=
                          new Date(new Date().toDateString())
                      )
                      .sort(
                        (a, b) =>
                          parseDate(a.dueDate) - parseDate(b.dueDate)
                      )
                      .map((fee) => (
                        <div className="deadline" key={fee._id}>
                          <div>
                            <strong>{fee.semester} Fee</strong>
                            <p>Remaining: {formatCurrency(
                              fee.totalAmount - fee.paidAmount
                            )}</p>
                          </div>
                          <span className="date">
                            {parseDate(fee.dueDate).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                              }
                            )}
                          </span>
                        </div>
                      ))}

                    {fees.length === 0 && (
                      <p className="muted">No fee records available.</p>
                    )}
                  </div>
                </section>

                <section className="panel activity">
                  <h3>Recent Transactions</h3>
                  <p className="muted">
                    Your latest recorded payments
                  </p>

                  {payments.length === 0 ? (
                    <p className="muted">
                      No transactions recorded yet.
                    </p>
                  ) : (
                    payments.slice(0, 3).map((payment) => (
                      <div className="transaction" key={payment._id}>
                        <div>
                          <strong>{payment.semester} Fee</strong>
                          <p>{formatDate(payment.date)}</p>
                        </div>
                        <strong>{formatCurrency(payment.amount)}</strong>
                        <span className="status">Paid</span>
                      </div>
                    ))
                  )}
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
                    disabled={fees.length === 0}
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
                        {fees.map((fee) => (
                          <option key={fee._id} value={fee.semester}>
                            {fee.semester}
                          </option>
                        ))}
                      </select>

                      <label>Amount (₹)</label>
                      <input
                        type="number"
                        min="1"
                        max={
                          fees.find(
                            (fee) => fee.semester === newPayment.semester
                          )
                            ? fees.find(
                                (fee) =>
                                  fee.semester === newPayment.semester
                              ).totalAmount -
                              fees.find(
                                (fee) =>
                                  fee.semester === newPayment.semester
                              ).paidAmount
                            : 0
                        }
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
                    All your saved fee payment transactions
                  </p>

                  {payments.length === 0 ? (
                    <p className="muted">
                      No payments recorded yet.
                    </p>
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
                        <div className="payment-table-row" key={payment._id}>
                          <strong>{payment.semester}</strong>
                          <span>{formatDate(payment.date)}</span>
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
              <section className="scholarships-page">
                <div className="scholarship-intro">
                  <div>
                    <h1>Find the right scholarship for you.</h1>
                    <p>
                      Explore financial support opportunities and keep track
                      of important application deadlines.
                    </p>
                  </div>
                  <div className="scholarship-count">
                    <strong>{scholarships.length}</strong>
                    <span>Scholarship{scholarships.length === 1 ? "" : "s"} listed</span>
                  </div>
                </div>

                <div className="scholarship-tools">
                  <input
                    type="text"
                    placeholder="Search by scholarship, provider or keyword..."
                    value={scholarshipSearch}
                    onChange={(e) => setScholarshipSearch(e.target.value)}
                    aria-label="Search scholarships"
                  />

                  <select
                    value={scholarshipCategory}
                    onChange={(e) => setScholarshipCategory(e.target.value)}
                    aria-label="Filter by category"
                  >
                    {scholarshipCategories.map((category) => (
                      <option key={category} value={category}>
                        {category === "All" ? "All categories" : category}
                      </option>
                    ))}
                  </select>
                </div>

                {filteredScholarships.length === 0 ? (
                  <div className="panel scholarship-empty">
                    <div className="empty-icon">🎓</div>
                    <h3>
                      {scholarships.length === 0
                        ? "No scholarships added yet"
                        : "No matching scholarships"}
                    </h3>
                    <p className="muted">
                      {scholarships.length === 0
                        ? "Scholarship opportunities added to FeeWise will appear here."
                        : "Try another search term or select a different category."}
                    </p>
                  </div>
                ) : (
                  <div className="scholarship-grid">
                    {filteredScholarships.map((scholarship) => {
                      const isExpired =
                        parseDate(scholarship.deadline) <
                        new Date(new Date().toDateString());

                      return (
                        <article className="scholarship-card" key={scholarship._id}>
                          <div className="scholarship-card-top">
                            <span className="scholarship-category">
                              {scholarship.category}
                            </span>
                            <span
                              className={`scholarship-status ${
                                isExpired || scholarship.status === "Closed"
                                  ? "closed"
                                  : "open"
                              }`}
                            >
                              {isExpired || scholarship.status === "Closed"
                                ? "Closed"
                                : "Open"}
                            </span>
                          </div>

                          <h3>{scholarship.name}</h3>
                          <p className="scholarship-provider">
                            {scholarship.provider}
                          </p>

                          <div className="scholarship-amount">
                            <span>Scholarship amount</span>
                            <strong>{formatCurrency(scholarship.amount)}</strong>
                          </div>

                          <p className="scholarship-description">
                            {scholarship.description}
                          </p>

                          <div className="scholarship-eligibility">
                            <strong>Eligibility</strong>
                            <p>{scholarship.eligibility}</p>
                          </div>

                          <div className="scholarship-deadline">
                            <span>Application deadline</span>
                            <strong>{formatDate(scholarship.deadline)}</strong>
                          </div>

                          {(() => {
                            const savedRecord = getSavedRecord(scholarship._id);
                            const actionBusy =
                              scholarshipActionLoading === scholarship._id ||
                              scholarshipActionLoading === savedRecord?._id;

                            return (
                              <div style={{ display: "grid", gap: "10px", marginTop: "14px" }}>
                                {savedRecord ? (
                                  <>
                                    <div style={{ color: "#16804a", fontWeight: 600, fontSize: "14px" }}>
                                      ✓ Saved to your scholarships
                                    </div>
                                    <label style={{ display: "grid", gap: "6px", fontSize: "13px", fontWeight: 600 }}>
                                      Application status
                                      <select
                                        value={savedRecord.status}
                                        disabled={actionBusy}
                                        onChange={(e) =>
                                          handleScholarshipStatusChange(
                                            savedRecord._id,
                                            e.target.value
                                          )
                                        }
                                        style={{ padding: "10px", border: "1px solid #d8deea", borderRadius: "8px", background: "#fff" }}
                                      >
                                        <option value="Not Applied">Not Applied</option>
                                        <option value="Applied">Applied</option>
                                        <option value="Approved">Approved</option>
                                        <option value="Rejected">Rejected</option>
                                      </select>
                                    </label>
                                    <button
                                      type="button"
                                      className="cancel-btn"
                                      disabled={actionBusy}
                                      onClick={() => handleRemoveScholarship(savedRecord._id)}
                                    >
                                      {actionBusy ? "Please wait..." : "Remove Saved Scholarship"}
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    className="scholarship-apply-btn"
                                    disabled={actionBusy}
                                    onClick={() => handleSaveScholarship(scholarship._id)}
                                  >
                                    {actionBusy ? "Saving..." : "+ Save Scholarship"}
                                  </button>
                                )}

                                {scholarship.applicationLink &&
                                !isExpired &&
                                scholarship.status !== "Closed" ? (
                                  <a
                                    className="scholarship-apply-btn"
                                    href={scholarship.applicationLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    Visit Application Website <span>↗</span>
                                  </a>
                                ) : (
                                  <button className="scholarship-apply-btn disabled" disabled>
                                    Applications Closed
                                  </button>
                                )}
                              </div>
                            );
                          })()}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {activePage === "Deadlines" && (
              <section className="deadlines-page">
                <div className="deadlines-intro">
                  <div>
                    <h1>Stay ahead of every deadline.</h1>
                    <p>Track your pending college fees and scholarship application dates in one place.</p>
                  </div>
                </div>

                <div className="deadline-stats">
                  <div className="deadline-stat-card">
                    <span>Overdue fee payments</span>
                    <strong>{overdueCount}</strong>
                    <small>Require your attention</small>
                  </div>
                  <div className="deadline-stat-card">
                    <span>Due within 7 days</span>
                    <strong>{dueSoonCount}</strong>
                    <small>Coming up soon</small>
                  </div>
                  <div className="deadline-stat-card">
                    <span>Upcoming deadlines</span>
                    <strong>{upcomingCount}</strong>
                    <small>More than 7 days away</small>
                  </div>
                </div>

                <section className="panel deadline-list-panel">
                  <div className="deadline-list-heading">
                    <div>
                      <h3>All Deadlines</h3>
                      <p className="muted">Your fee and scholarship dates, sorted by date.</p>
                    </div>
                    <span className="deadline-total">{deadlineItems.length} total</span>
                  </div>

                  {deadlineItems.length === 0 ? (
                    <div className="deadline-empty">
                      <h3>No deadlines to show yet</h3>
                      <p className="muted">Add a fee record or scholarship to see its deadline here.</p>
                    </div>
                  ) : (
                    <div className="deadline-list">
                      {deadlineItems.map((item) => (
                        <article className="deadline-item" key={item.id}>
                          <div className="deadline-item-main">
                            <span className={`deadline-type ${item.type === "Scholarship" ? "scholarship-type" : "fee-type"}`}>
                              {item.type}
                            </span>
                            <h4>{item.title}</h4>
                            <p>{formatDate(item.date)}</p>
                          </div>
                          <div className="deadline-item-side">
                            {item.type === "College Fee" ? (
                              <strong>{formatCurrency(item.amount)} pending</strong>
                            ) : (
                              <strong>{formatCurrency(item.amount)} scholarship</strong>
                            )}
                            <span className={`deadline-badge ${item.status.toLowerCase().replaceAll(" ", "-")}`}>
                              {item.status}
                            </span>
                            <small>
                              {item.status === "Overdue"
                                ? `${Math.abs(item.days)} day${Math.abs(item.days) === 1 ? "" : "s"} overdue`
                                : item.status === "Closed"
                                ? "Applications closed"
                                : item.days === 0
                                ? "Due today"
                                : `${item.days} day${item.days === 1 ? "" : "s"} left`}
                            </small>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </section>
            )}

            {activePage === "Expenses" && (() => {
              const currentMonth = new Date();
              const monthlyExpenses = expenses.filter((expense) => {
                const expenseDate = parseDate(expense.date);
                return (
                  expenseDate.getMonth() === currentMonth.getMonth() &&
                  expenseDate.getFullYear() === currentMonth.getFullYear()
                );
              });
              const totalExpenseAmount = expenses.reduce(
                (sum, expense) => sum + Number(expense.amount || 0),
                0
              );
              const monthlyExpenseAmount = monthlyExpenses.reduce(
                (sum, expense) => sum + Number(expense.amount || 0),
                0
              );
              const categoryTotals = ["Books", "Travel", "Accommodation", "Food", "Others"]
                .map((category) => ({
                  category,
                  amount: expenses
                    .filter((expense) => expense.category === category)
                    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0),
                }))
                .filter((item) => item.amount > 0)
                .sort((a, b) => b.amount - a.amount);

              return (
                <section className="expenses-page">
                  <div className="intro">
                    <div>
                      <h1>Understand where your money goes.</h1>
                      <p>Record and manage your education-related spending.</p>
                    </div>
                    <button
                      className="primary-btn"
                      onClick={() => {
                        if (showExpenseForm) {
                          resetExpenseForm();
                        } else {
                          setEditingExpenseId("");
                          setNewExpense({
                            title: "",
                            amount: "",
                            category: "Books",
                            date: "",
                            paymentMethod: "UPI",
                            description: "",
                          });
                          setShowExpenseForm(true);
                        }
                      }}
                    >
                      {showExpenseForm ? "Cancel" : "+ Add Expense"}
                    </button>
                  </div>

                  <section className="stats">
                    <div className="stat-card">
                      <p>Total Expenses</p>
                      <h2>{formatCurrency(totalExpenseAmount)}</h2>
                      <span>All recorded expenses</span>
                    </div>
                    <div className="stat-card">
                      <p>This Month</p>
                      <h2>{formatCurrency(monthlyExpenseAmount)}</h2>
                      <span>{currentMonth.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</span>
                    </div>
                    <div className="stat-card">
                      <p>Transactions</p>
                      <h2>{expenses.length}</h2>
                      <span>Expenses recorded</span>
                    </div>
                  </section>

                  {showExpenseForm && (
                    <section className="panel payment-form">
                      <h3>{editingExpenseId ? "Edit Expense" : "Add a New Expense"}</h3>
                      <p className="muted">Enter the details of your expense.</p>
                      <form onSubmit={handleExpenseSubmit}>
                        <label>Expense Title</label>
                        <input
                          type="text"
                          placeholder="e.g. Programming books"
                          value={newExpense.title}
                          onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })}
                          required
                        />

                        <label>Amount (₹)</label>
                        <input
                          type="number"
                          min="1"
                          placeholder="Enter amount"
                          value={newExpense.amount}
                          onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                          required
                        />

                        <label>Category</label>
                        <select
                          value={newExpense.category}
                          onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                        >
                          <option>Books</option>
                          <option>Travel</option>
                          <option>Accommodation</option>
                          <option>Food</option>
                          <option>Others</option>
                        </select>

                        <label>Date</label>
                        <input
                          type="date"
                          value={newExpense.date}
                          onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
                          required
                        />

                        <label>Payment Method</label>
                        <select
                          value={newExpense.paymentMethod}
                          onChange={(e) => setNewExpense({ ...newExpense, paymentMethod: e.target.value })}
                        >
                          <option>UPI</option>
                          <option>Cash</option>
                          <option>Card</option>
                          <option>Online</option>
                          <option>Other</option>
                        </select>

                        <label>Description (Optional)</label>
                        <textarea
                          rows="3"
                          placeholder="Add a short note"
                          value={newExpense.description}
                          onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                        />

                        <div className="form-actions">
                          <button type="submit" className="primary-btn" disabled={expenseSaving}>
                            {expenseSaving ? "Saving..." : editingExpenseId ? "Update Expense" : "Save Expense"}
                          </button>
                          <button type="button" className="cancel-btn" onClick={resetExpenseForm}>
                            Cancel
                          </button>
                        </div>
                      </form>
                    </section>
                  )}

                  <section className="content-grid">
                    <div className="panel">
                      <h3>Spending by Category</h3>
                      <p className="muted">Your recorded expenses grouped by type.</p>
                      {categoryTotals.length === 0 ? (
                        <p className="muted">Your category breakdown will appear here.</p>
                      ) : (
                        categoryTotals.map((item) => (
                          <div key={item.category} style={{ margin: "16px 0" }}>
                            <div className="progress-info">
                              <strong>{item.category}</strong>
                              <span>{formatCurrency(item.amount)}</span>
                            </div>
                            <div className="progress-bar">
                              <div
                                className="progress-fill"
                                style={{
                                  width: `${totalExpenseAmount > 0 ? (item.amount / totalExpenseAmount) * 100 : 0}%`,
                                }}
                              />
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="panel">
                      <h3>Expense Summary</h3>
                      <p className="muted">A quick look at your spending.</p>
                      <div className="deadline">
                        <div>
                          <strong>Highest category</strong>
                          <p>{categoryTotals[0]?.category || "No data yet"}</p>
                        </div>
                        <strong>{categoryTotals[0] ? formatCurrency(categoryTotals[0].amount) : "—"}</strong>
                      </div>
                      <div className="deadline">
                        <div>
                          <strong>Average per transaction</strong>
                          <p>Across all recorded expenses</p>
                        </div>
                        <strong>{formatCurrency(expenses.length ? totalExpenseAmount / expenses.length : 0)}</strong>
                      </div>
                    </div>
                  </section>

                  <section className="panel activity">
                    <h3>Expense History</h3>
                    <p className="muted">All your saved expenses, newest first.</p>
                    {expenses.length === 0 ? (
                      <p className="muted">No expenses recorded yet. Select “Add Expense” to create your first record.</p>
                    ) : (
                      <div className="payment-table">
                        <div
                          className="payment-table-header expense-table-header"
                          style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr 1fr 1.3fr", gap: "12px", alignItems: "center" }}
                        >
                          <span>Expense</span>
                          <span>Category</span>
                          <span>Date</span>
                          <span>Amount</span>
                          <span>Actions</span>
                        </div>
                        {expenses.map((expense) => (
                          <div
                            className="payment-table-row expense-table-row"
                            key={expense._id}
                            style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr 1fr 1.3fr", gap: "12px", alignItems: "center" }}
                          >
                            <div>
                              <strong>{expense.title}</strong>
                              <small style={{ display: "block", color: "#7b8194", marginTop: "4px" }}>{expense.paymentMethod}</small>
                            </div>
                            <span>{expense.category}</span>
                            <span>{formatDate(expense.date)}</span>
                            <strong>{formatCurrency(Number(expense.amount))}</strong>
                            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                              <button type="button" className="cancel-btn" onClick={() => handleEditExpense(expense)}>Edit</button>
                              <button
                                type="button"
                                className="cancel-btn"
                                onClick={() => handleDeleteExpense(expense._id)}
                                style={{ color: "#c0392b" }}
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </section>
              );
            })()}
          </>
        )}

        <footer>
          © 2026 FeeWise. Your Education. Your Finances. Under Control.
        </footer>
      </main>
    </div>
  );
}

export default App;
