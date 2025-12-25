const mongoose = require("mongoose");

const guideSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        location: {
            country: String,
            city: String,
            coordinates: {
                lat: Number,
                lng: Number,
            },
        },
        description: {
            type: String,
            required: true,
        },
        history: { type: String },
        culture: { type: String },
        attractions: [
            {
                name: { type: String },
                description: { type: String },
                image: { type: String },
            },
        ],
        recommendations: {
            lodging: [
                {
                    name: { type: String },
                    lodgingType: { type: String },
                    description: { type: String },
                    link: { type: String },
                },
            ],
            dining: [
                {
                    name: { type: String },
                    cuisine: { type: String },
                    description: { type: String },
                    link: { type: String },
                },
            ],
            activities: [
                {
                    name: { type: String },
                    activityType: { type: String },
                    description: { type: String },
                    link: { type: String },
                },
            ],
        },
        images: [String],
        interestingFacts: [String],
        category: {
            type: String,
            enum: ["Adventure", "Leisure", "Cultural", "Nature", "Urban"],
            default: "Adventure",
        },
        averageRating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5,
        },
    },
    {
        timestamps: true,
    }
);

// Text index for search
guideSchema.index({ title: "text", description: "text", "location.country": "text", "location.city": "text" });

module.exports = mongoose.model("Guide", guideSchema);
