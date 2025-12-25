const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        targetModel: {
            type: String,
            required: true,
            enum: ["Guide", "Itinerary"],
        },
        targetId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            refPath: "targetModel",
        },
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5,
        },
        comment: {
            type: String,
            required: true,
            maxlength: 1000,
        },
        tags: [String],
    },
    {
        timestamps: true,
    }
);

reviewSchema.index({ user: 1, targetId: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);
