const mongoose = require("mongoose");

const itinerarySchema = new mongoose.Schema(
    {
        creator: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        title: {
            type: String,
            required: true,
            default: "My Trip",
        },
        destination: {
            type: String,
            required: true,
        },
        startDate: Date,
        endDate: Date,
        durationDays: {
            type: Number,
            required: true,
        },
        budget: {
            amount: Number,
            currency: { type: String, default: "USD" },
        },
        activities: [
            {
                day: Number,
                items: [
                    {
                        time: String,
                        activity: String,
                        location: String,
                        notes: String,
                    },
                ],
            },
        ],
        isPublic: {
            type: Boolean,
            default: false,
        },
        likes: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
        ],
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Itinerary", itinerarySchema);
