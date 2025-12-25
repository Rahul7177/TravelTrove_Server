const express = require("express");
const Itinerary = require("../models/Itinerary");
const Review = require("../models/Review");
const { auth, adminAuth } = require("../middleware/auth");

const router = express.Router();

/**
 * @swagger
 * /api/itineraries:
 *   get:
 *     summary: Get all public itineraries
 *     tags: [Itineraries]
 *     parameters:
 *       - in: query
 *         name: destination
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of public itineraries
 */
router.get("/", async (req, res) => {
    try {
        const { destination } = req.query;
        let query = { isPublic: true };

        if (destination) {
            query.destination = { $regex: destination, $options: "i" };
        }

        const itineraries = await Itinerary.find(query)
            .populate("creator", "username profilePicture")
            .sort({ createdAt: -1 });
        res.json(itineraries);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/itineraries/my:
 *   get:
 *     summary: Get current user's itineraries
 *     tags: [Itineraries]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User's itineraries
 */
router.get("/my", auth, async (req, res) => {
    try {
        const itineraries = await Itinerary.find({ creator: req.user._id })
            .sort({ createdAt: -1 });
        res.json(itineraries);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/itineraries/liked:
 *   get:
 *     summary: Get user's liked itineraries
 *     tags: [Itineraries]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liked itineraries
 */
router.get("/liked", auth, async (req, res) => {
    try {
        const itineraries = await Itinerary.find({ likes: req.user._id })
            .populate("creator", "username profilePicture")
            .sort({ createdAt: -1 });
        res.json(itineraries);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/itineraries/{id}:
 *   get:
 *     summary: Get itinerary by ID
 *     tags: [Itineraries]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Itinerary details
 */
router.get("/:id", async (req, res) => {
    try {
        const itinerary = await Itinerary.findById(req.params.id)
            .populate("creator", "username profilePicture");

        if (!itinerary) {
            return res.status(404).json({ message: "Itinerary not found" });
        }

        // Get reviews
        const reviews = await Review.find({ targetModel: "Itinerary", targetId: itinerary._id })
            .populate("user", "username profilePicture")
            .sort({ createdAt: -1 });

        res.json({ ...itinerary.toObject(), reviews });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/itineraries:
 *   post:
 *     summary: Create a new itinerary
 *     tags: [Itineraries]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - destination
 *               - durationDays
 *             properties:
 *               title:
 *                 type: string
 *               destination:
 *                 type: string
 *               durationDays:
 *                 type: number
 *               budget:
 *                 type: object
 *               activities:
 *                 type: array
 *     responses:
 *       201:
 *         description: Itinerary created
 */
router.post("/", async (req, res) => {
    try {
        // Get user from token if provided (optional)
        let userId = null;
        const token = req.header("Authorization")?.replace("Bearer ", "");
        if (token) {
            try {
                const jwt = require("jsonwebtoken");
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                userId = decoded.userId;
            } catch (e) {
                // Invalid token, continue as guest
            }
        }

        const itinerary = new Itinerary({
            ...req.body,
            creator: userId,
        });
        await itinerary.save();
        res.status(201).json(itinerary);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/itineraries/{id}:
 *   put:
 *     summary: Update itinerary
 *     tags: [Itineraries]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Itinerary updated
 */
router.put("/:id", auth, async (req, res) => {
    try {
        const itinerary = await Itinerary.findById(req.params.id);

        if (!itinerary) {
            return res.status(404).json({ message: "Itinerary not found" });
        }

        // Check ownership or admin
        if (itinerary.creator.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized" });
        }

        const updated = await Itinerary.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updated);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/itineraries/{id}:
 *   delete:
 *     summary: Delete itinerary
 *     tags: [Itineraries]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Itinerary deleted
 */
router.delete("/:id", auth, async (req, res) => {
    try {
        const itinerary = await Itinerary.findById(req.params.id);

        if (!itinerary) {
            return res.status(404).json({ message: "Itinerary not found" });
        }

        if (itinerary.creator.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized" });
        }

        await Itinerary.findByIdAndDelete(req.params.id);
        await Review.deleteMany({ targetModel: "Itinerary", targetId: req.params.id });
        res.json({ message: "Itinerary deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/itineraries/{id}/like:
 *   post:
 *     summary: Like/unlike an itinerary
 *     tags: [Itineraries]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Like toggled
 */
router.post("/:id/like", auth, async (req, res) => {
    try {
        const itinerary = await Itinerary.findById(req.params.id);

        if (!itinerary) {
            return res.status(404).json({ message: "Itinerary not found" });
        }

        const likeIndex = itinerary.likes.indexOf(req.user._id);
        if (likeIndex > -1) {
            itinerary.likes.splice(likeIndex, 1);
        } else {
            itinerary.likes.push(req.user._id);
        }

        await itinerary.save();
        res.json({ likes: itinerary.likes.length, liked: likeIndex === -1 });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
