
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const connectDB = require("./config/db");

const Fee = require("./models/Fee");
const Payment = require("./models/Payment");
const Scholarship = require("./models/Scholarship");
const StudentScholarship = require("./models/StudentScholarship");
const Expense = require("./models/Expense");

const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ==================== HOME AND HEALTH APIs ====================

app.get("/", (req, res) => {
    res.send("Welcome to FeeWise Backend!");
});

app.get("/api/health", (req, res) => {
    res.json({
        status: "success",
        message: "FeeWise API is running"
    });
});

// ==================== FEE APIs ====================

// Get all fees
app.get("/api/fees", async (req, res) => {
    try {
        const fees = await Fee.find();

        res.status(200).json(fees);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch fees",
            error: error.message
        });
    }
});

// Add fee
app.post("/api/fees", async (req, res) => {
    try {
        const newFee = new Fee(req.body);
        const savedFee = await newFee.save();

        res.status(201).json(savedFee);
    } catch (error) {
        res.status(400).json({
            message: "Failed to add fee",
            error: error.message
        });
    }
});

// Update fee
app.put("/api/fees/:id", async (req, res) => {
    try {
        const fee = await Fee.findById(req.params.id);

        if (!fee) {
            return res.status(404).json({
                message: "Fee record not found"
            });
        }

        if (req.body.semester !== undefined) {
            fee.semester = req.body.semester;
        }

        if (req.body.totalAmount !== undefined) {
            fee.totalAmount = req.body.totalAmount;
        }

        if (req.body.paidAmount !== undefined) {
            fee.paidAmount = req.body.paidAmount;
        }

        if (req.body.dueDate !== undefined) {
            fee.dueDate = req.body.dueDate;
        }

        const updatedFee = await fee.save();

        res.status(200).json({
            message: "Fee record updated successfully",
            fee: updatedFee
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to update fee",
            error: error.message
        });
    }
});

// Delete fee
app.delete("/api/fees/:id", async (req, res) => {
    try {
        const deletedFee = await Fee.findByIdAndDelete(req.params.id);

        if (!deletedFee) {
            return res.status(404).json({
                message: "Fee record not found"
            });
        }

        res.status(200).json({
            message: "Fee record deleted successfully",
            fee: deletedFee
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to delete fee",
            error: error.message
        });
    }
});

// ==================== PAYMENT APIs ====================

// Get payment history
app.get("/api/payments", async (req, res) => {
    try {
        const payments = await Payment.find().sort({ date: -1 });

        res.status(200).json(payments);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch payments",
            error: error.message
        });
    }
});

// Add payment
app.post("/api/payments", async (req, res) => {
    try {
        const { feeId, amount, date, method } = req.body;

        if (!feeId || !amount || !date || !method) {
            return res.status(400).json({
                message: "Please provide all payment details"
            });
        }

        const paymentAmount = Number(amount);
        const paymentDate = new Date(date);

        if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
            return res.status(400).json({
                message: "Payment amount must be greater than zero"
            });
        }

        if (isNaN(paymentDate.getTime())) {
            return res.status(400).json({
                message: "Invalid payment date"
            });
        }

        const fee = await Fee.findById(feeId);

        if (!fee) {
            return res.status(404).json({
                message: "Fee record not found"
            });
        }

        const pendingAmount = fee.totalAmount - fee.paidAmount;

        if (paymentAmount > pendingAmount) {
            return res.status(400).json({
                message: "Payment cannot exceed the pending fee amount"
            });
        }

        const previousPaidAmount = fee.paidAmount;

        fee.paidAmount += paymentAmount;
        await fee.save();

        try {
            const payment = await Payment.create({
                feeId: fee._id,
                semester: fee.semester,
                amount: paymentAmount,
                date: paymentDate,
                method
            });

            res.status(201).json({
                message: "Payment recorded successfully",
                payment,
                fee
            });
        } catch (error) {
            fee.paidAmount = previousPaidAmount;
            await fee.save();
            throw error;
        }

    } catch (error) {
        res.status(400).json({
            message: "Failed to record payment",
            error: error.message
        });
    }
});

// ==================== SCHOLARSHIP APIs ====================

// Get all scholarships
app.get("/api/scholarships", async (req, res) => {
    try {
        const scholarships = await Scholarship.find().sort({
            deadline: 1
        });

        res.status(200).json(scholarships);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch scholarships",
            error: error.message
        });
    }
});

// Add scholarship
app.post("/api/scholarships", async (req, res) => {
    try {
        const newScholarship = new Scholarship(req.body);
        const savedScholarship = await newScholarship.save();

        res.status(201).json({
            message: "Scholarship added successfully",
            scholarship: savedScholarship
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to add scholarship",
            error: error.message
        });
    }
});

// Update scholarship
app.put("/api/scholarships/:id", async (req, res) => {
    try {
        const updatedScholarship = await Scholarship.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedScholarship) {
            return res.status(404).json({
                message: "Scholarship not found"
            });
        }

        res.status(200).json({
            message: "Scholarship updated successfully",
            scholarship: updatedScholarship
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to update scholarship",
            error: error.message
        });
    }
});

// Delete scholarship
app.delete("/api/scholarships/:id", async (req, res) => {
    try {
        const deletedScholarship = await Scholarship.findByIdAndDelete(
            req.params.id
        );

        if (!deletedScholarship) {
            return res.status(404).json({
                message: "Scholarship not found"
            });
        }

        res.status(200).json({
            message: "Scholarship deleted successfully",
            scholarship: deletedScholarship
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to delete scholarship",
            error: error.message
        });
    }
});

// ==================== STUDENT SCHOLARSHIP APIs ====================

// Get all saved scholarships
app.get("/api/student-scholarships", async (req, res) => {
    try {
        const savedScholarships = await StudentScholarship.find({
            studentId: "demo-student"
        }).populate("scholarshipId");

        res.status(200).json(savedScholarships);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch saved scholarships",
            error: error.message
        });
    }
});

// Save a scholarship
app.post("/api/student-scholarships", async (req, res) => {
    try {
        const { scholarshipId } = req.body;

        if (!scholarshipId) {
            return res.status(400).json({
                message: "Scholarship ID is required"
            });
        }

        if (!mongoose.isValidObjectId(scholarshipId)) {
            return res.status(400).json({
                message: "Invalid scholarship ID"
            });
        }

        const scholarship = await Scholarship.findById(scholarshipId);

        if (!scholarship) {
            return res.status(404).json({
                message: "Scholarship not found"
            });
        }

        const savedRecord = await StudentScholarship.findOneAndUpdate(
            {
                studentId: "demo-student",
                scholarshipId
            },
            {
                $setOnInsert: {
                    status: "Not Applied"
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        res.status(201).json({
            message: "Scholarship saved successfully",
            savedScholarship: savedRecord
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to save scholarship",
            error: error.message
        });
    }
});

// Update application status
app.put("/api/student-scholarships/:id", async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Not Applied",
            "Applied",
            "Approved",
            "Rejected"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid application status"
            });
        }

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid saved scholarship ID"
            });
        }

        const updatedRecord = await StudentScholarship.findOneAndUpdate(
            {
                _id: req.params.id,
                studentId: "demo-student"
            },
            {
                status
            },
            {
                new: true,
                runValidators: true
            }
        ).populate("scholarshipId");

        if (!updatedRecord) {
            return res.status(404).json({
                message: "Saved scholarship not found"
            });
        }

        res.status(200).json({
            message: "Application status updated successfully",
            savedScholarship: updatedRecord
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to update application status",
            error: error.message
        });
    }
});

// Remove a saved scholarship
app.delete("/api/student-scholarships/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid saved scholarship ID"
            });
        }

        const deletedRecord = await StudentScholarship.findOneAndDelete({
            _id: req.params.id,
            studentId: "demo-student"
        });

        if (!deletedRecord) {
            return res.status(404).json({
                message: "Saved scholarship not found"
            });
        }

        res.status(200).json({
            message: "Scholarship removed successfully",
            savedScholarship: deletedRecord
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to remove scholarship",
            error: error.message
        });
    }
});

// ==================== EXPENSE APIs ====================

// Get all expenses
app.get("/api/expenses", async (req, res) => {
    try {
        const expenses = await Expense.find({
            studentId: "demo-student"
        }).sort({ date: -1 });

        res.status(200).json(expenses);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch expenses",
            error: error.message
        });
    }
});

// Add a new expense
app.post("/api/expenses", async (req, res) => {
    try {
        const {
            title,
            amount,
            category,
            date,
            paymentMethod,
            description
        } = req.body;

        if (!title || amount === undefined || !category || !date) {
            return res.status(400).json({
                message: "Please provide all required expense details"
            });
        }

        const expenseAmount = Number(amount);
        const expenseDate = new Date(date);

        if (!Number.isFinite(expenseAmount) || expenseAmount <= 0) {
            return res.status(400).json({
                message: "Expense amount must be greater than zero"
            });
        }

        if (isNaN(expenseDate.getTime())) {
            return res.status(400).json({
                message: "Invalid expense date"
            });
        }

        const expense = await Expense.create({
            studentId: "demo-student",
            title,
            amount: expenseAmount,
            category,
            date: expenseDate,
            paymentMethod,
            description
        });

        res.status(201).json({
            message: "Expense added successfully",
            expense
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to add expense",
            error: error.message
        });
    }
});

// Update an expense
app.put("/api/expenses/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid expense ID"
            });
        }

        const updatedExpense = await Expense.findOneAndUpdate(
            {
                _id: req.params.id,
                studentId: "demo-student"
            },
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedExpense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.status(200).json({
            message: "Expense updated successfully",
            expense: updatedExpense
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to update expense",
            error: error.message
        });
    }
});

// Delete an expense
app.delete("/api/expenses/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid expense ID"
            });
        }

        const deletedExpense = await Expense.findOneAndDelete({
            _id: req.params.id,
            studentId: "demo-student"
        });

        if (!deletedExpense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.status(200).json({
            message: "Expense deleted successfully",
            expense: deletedExpense
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to delete expense",
            error: error.message
        });
    }
});

// ==================== START SERVER ====================

connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(
                `FeeWise server running on http://localhost:${PORT}`
            );
        });
    })
    .catch((error) => {
        console.error("Server startup failed:", error.message);
    });
