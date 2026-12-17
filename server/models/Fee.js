
const mongoose = require("mongoose");

const feeSchema = new mongoose.Schema(
    {
        semester: {
            type: String,
            required: true
        },

        totalAmount: {
            type: Number,
            required: true,
            min: 0
        },

        paidAmount: {
            type: Number,
            required: true,
            min: 0,
            validate: {
                validator: function (value) {
                    return value <= this.totalAmount;
                },
                message: "Paid amount cannot exceed total amount"
            }
        },

        dueDate: {
            type: Date,
            required: true
        }
    },
    {
        timestamps: true
    }
);

const Fee = mongoose.model("Fee", feeSchema);

module.exports = Fee;
