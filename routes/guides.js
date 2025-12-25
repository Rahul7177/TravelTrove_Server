const express = require("express");
const Guide = require("../models/Guide");
const Review = require("../models/Review");
const { auth, adminAuth } = require("../middleware/auth");

const router = express.Router();

/**
 * @swagger
 * /api/guides:
 *   get:
 *     summary: Get all guides with search and filter
 *     tags: [Guides]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term for title, description, location
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [Adventure, Leisure, Cultural, Nature, Urban]
 *         description: Filter by category
 *       - in: query
 *         name: country
 *         schema:
 *           type: string
 *         description: Filter by country
 *     responses:
 *       200:
 *         description: List of guides
 */
router.get("/", async (req, res) => {
    try {
        const { search, category, country } = req.query;
        let query = {};

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
                { "location.country": { $regex: search, $options: "i" } },
                { "location.city": { $regex: search, $options: "i" } },
            ];
        }

        if (category) {
            query.category = category;
        }

        if (country) {
            query["location.country"] = { $regex: country, $options: "i" };
        }

        const guides = await Guide.find(query).sort({ createdAt: -1 });
        res.json(guides);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/guides/{id}:
 *   get:
 *     summary: Get guide by ID
 *     tags: [Guides]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Guide details
 *       404:
 *         description: Guide not found
 */
router.get("/:id", async (req, res) => {
    try {
        const guide = await Guide.findById(req.params.id);
        if (!guide) {
            return res.status(404).json({ message: "Guide not found" });
        }

        // Get reviews for this guide
        const reviews = await Review.find({ targetModel: "Guide", targetId: guide._id })
            .populate("user", "username profilePicture")
            .sort({ createdAt: -1 });

        res.json({ ...guide.toObject(), reviews });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/guides:
 *   post:
 *     summary: Create a new guide (Admin only)
 *     tags: [Guides]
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
 *               - description
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               location:
 *                 type: object
 *               category:
 *                 type: string
 *     responses:
 *       201:
 *         description: Guide created
 *       403:
 *         description: Admin access required
 */
router.post("/", adminAuth, async (req, res) => {
    try {
        const guide = new Guide(req.body);
        await guide.save();
        res.status(201).json(guide);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/guides/{id}:
 *   put:
 *     summary: Update guide (Admin only)
 *     tags: [Guides]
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
 *         description: Guide updated
 */
router.put("/:id", adminAuth, async (req, res) => {
    try {
        const guide = await Guide.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!guide) {
            return res.status(404).json({ message: "Guide not found" });
        }
        res.json(guide);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/guides/{id}:
 *   delete:
 *     summary: Delete guide (Admin only)
 *     tags: [Guides]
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
 *         description: Guide deleted
 */
router.delete("/:id", adminAuth, async (req, res) => {
    try {
        const guide = await Guide.findByIdAndDelete(req.params.id);
        if (!guide) {
            return res.status(404).json({ message: "Guide not found" });
        }
        // Delete associated reviews
        await Review.deleteMany({ targetModel: "Guide", targetId: req.params.id });
        res.json({ message: "Guide deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
