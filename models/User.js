const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            minlength: 3,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
            match: [/^\S+@\S+\.\S+$/, "Please use a valid email address"],
        },
        password: {
            type: String,
            required: true,
            minlength: 6,
        },
        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user",
        },
        profilePicture: {
            type: String,
            default: "",
        },
        bio: {
            type: String,
            maxlength: 250,
        },
        savedGuides: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Guide",
            },
        ],
        savedItineraries: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Itinerary",
            },
        ],
        joinedGroups: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Group",
            },
        ],
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("User", userSchema);
