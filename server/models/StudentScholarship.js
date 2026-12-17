
const mongoose = require("mongoose");

const studentScholarshipSchema = new mongoose.Schema(
    {
        studentId: {
            type: String,
            required: true,
            default: "demo-student"
        },
        scholarshipId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Scholarship",
            required: true
        },
        status: {
            type: String,
            enum: [
                "Not Applied",
                "Applied",
                "Approved",
                "Rejected"
            ],
            default: "Not Applied"
        }
    },
    { timestamps: true }
);

// A student can save a scholarship only once.
studentScholarshipSchema.index(
    { studentId: 1, scholarshipId: 1 },
    { unique: true }
);

const StudentScholarship = mongoose.model(
    "StudentScholarship",
    studentScholarshipSchema
);

module.exports = StudentScholarship;
