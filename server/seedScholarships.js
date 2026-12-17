
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();

const mongoose = require("mongoose");
const Scholarship = require("./models/Scholarship");

const scholarships = [
    {
        name: "PM-USP Central Sector Scheme of Scholarship",
        provider: "Ministry of Education, Government of India",
        description:
            "A merit-cum-means scholarship supporting eligible college and university students. The published scheme rate is Rs. 12,000 per year for the first three years of graduation. Students pursuing B.Tech or BE can receive Rs. 20,000 in the fourth year, subject to scheme conditions.",
        amount: 12000,
        category: "Merit-based",
        eligibility:
            "Fresh applicants must have completed Class 12 in the preceding academic year, be in the top 20th percentile of their board, pursue a regular graduation course, and have family income up to Rs. 4.5 lakh per year. Students must meet the scheme's other conditions. Later-year students may apply for renewal if they were previously selected and meet renewal conditions.",
        deadline: new Date("2026-12-31"),
        applicationLink: "https://scholarships.gov.in/",
        status: "Open"
    }
];

const seedScholarships = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected!");

        for (const scholarshipData of scholarships) {
            const scholarship = await Scholarship.findOneAndUpdate(
                { name: scholarshipData.name },
                { $set: scholarshipData },
                {
                    new: true,
                    upsert: true,
                    runValidators: true
                }
            );

            console.log("Scholarship saved:", scholarship.name);
        }

        console.log("Scholarship data added successfully!");

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

seedScholarships();
