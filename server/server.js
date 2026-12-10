
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

let fees = [
    {
        id: 1,
        semester: "Semester 1",
        totalAmount: 60000,
        paidAmount: 40000,
        dueDate: "2026-12-20"
    },
    {
        id: 2,
        semester: "Semester 2",
        totalAmount: 60000,
        paidAmount: 40000,
        dueDate: "2027-05-20"
    }
];

app.get("/", (req, res) => {
    res.send("Welcome to FeeWise Backend!");
});

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "FeeWise backend is running successfully!"
    });
});

app.get("/api/fees", (req, res) => {
    res.json({
        success: true,
        fees: fees
    });
});

app.post("/api/fees", (req, res) => {
    const { semester, totalAmount, paidAmount, dueDate } = req.body;

    if (!semester || totalAmount == null || paidAmount == null || !dueDate) {
        return res.status(400).json({
            success: false,
            message: "Please provide all fee details."
        });
    }

    if (
        !Number.isFinite(Number(totalAmount)) ||
        !Number.isFinite(Number(paidAmount)) ||
        Number(totalAmount) <= 0 ||
        Number(paidAmount) < 0 ||
        Number(paidAmount) > Number(totalAmount)
    ) {
        return res.status(400).json({
            success: false,
            message: "Please enter valid fee amounts."
        });
    }

    const newFee = {
        id: fees.length + 1,
        semester,
        totalAmount: Number(totalAmount),
        paidAmount: Number(paidAmount),
        dueDate
    };

    fees.push(newFee);

    res.status(201).json({
        success: true,
        message: "Fee record added successfully!",
        fee: newFee
    });
});

app.listen(PORT, () => {
    console.log(`FeeWise server running on http://localhost:${PORT}`);
});
