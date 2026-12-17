
const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
    {
        feeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Fee",
            required: true
        },

        semester: {
            type: String,
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 1
        },

        date: {
            type: Date,
            required: true
        },

        method: {
            type: String,
            required: true,
            enum: ["Online", "Bank Transfer", "Cash", "UPI"]
        },

        status: {
            type: String,
            default: "Paid"
        }
    },
    {
        timestamps: true
    }
);

const Payment = mongoose.model("Payment", paymentSchema);

module.exports = Payment;
