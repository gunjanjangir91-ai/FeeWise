
const mongoose = require("mongoose");

const scholarshipSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        provider: {
            type: String,
            required: true
        },

        description: {
            type: String,
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 0
        },

        category: {
            type: String,
            required: true
        },

        eligibility: {
            type: String,
            required: true
        },

        deadline: {
            type: Date,
            required: true
        },

        applicationLink: {
            type: String,
            default: ""
        },

        status: {
            type: String,
            enum: ["Open", "Closed"],
            default: "Open"
        }
    },
    {
        timestamps: true
    }
);

const Scholarship = mongoose.model(
    "Scholarship",
    scholarshipSchema
);

module.exports = Scholarship;
