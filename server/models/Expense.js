
const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
    {
        studentId: {
            type: String,
            required: true,
            default: "demo-student"
        },
        title: {
            type: String,
            required: true,
            trim: true
        },
        amount: {
            type: Number,
            required: true,
            min: 1
        },
        category: {
            type: String,
            required: true,
            enum: [
                "Books",
                "Travel",
                "Accommodation",
                "Food",
                "Others"
            ]
        },
        date: {
            type: Date,
            required: true
        },
        paymentMethod: {
            type: String,
            enum: ["Cash", "UPI", "Card", "Online", "Other"],
            default: "UPI"
        },
        description: {
            type: String,
            default: ""
        }
    },
    { timestamps: true }
);

const Expense = mongoose.model("Expense", expenseSchema);

module.exports = Expense;
