const express = require("express");
const Guide = require("../models/Guide");
const Itinerary = require("../models/Itinerary");
const Review = require("../models/Review");
const User = require("../models/User");
const { adminAuth } = require("../middleware/auth");

const router = express.Router();

/**
 * @swagger
 * /api/admin/stats:
 *   get:
 *     summary: Get admin dashboard stats
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics
 */
router.get("/stats", adminAuth, async (req, res) => {
    try {
        const [guides, itineraries, reviews, users] = await Promise.all([
            Guide.countDocuments(),
            Itinerary.countDocuments(),
            Review.countDocuments(),
            User.countDocuments(),
        ]);

        res.json({ guides, itineraries, reviews, users });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/admin/reviews:
 *   get:
 *     summary: Get all reviews for moderation
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All reviews
 */
router.get("/reviews", adminAuth, async (req, res) => {
    try {
        const reviews = await Review.find()
            .populate("user", "username email")
            .populate("targetId", "title")
            .sort({ createdAt: -1 });
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     summary: Get all users
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All users
 */
router.get("/users", adminAuth, async (req, res) => {
    try {
        const users = await User.find().select("-password").sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/admin/users/{id}/role:
 *   put:
 *     summary: Update user role
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [user, admin]
 *     responses:
 *       200:
 *         description: Role updated
 */
router.put("/users/:id/role", adminAuth, async (req, res) => {
    try {
        const { role } = req.body;
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { role },
            { new: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/admin/itineraries:
 *   get:
 *     summary: Get all itineraries
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All itineraries
 */
router.get("/itineraries", adminAuth, async (req, res) => {
    try {
        const itineraries = await Itinerary.find()
            .populate("creator", "username email")
            .sort({ createdAt: -1 });
        res.json(itineraries);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
