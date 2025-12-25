const express = require("express");
const Review = require("../models/Review");
const Guide = require("../models/Guide");
const { auth } = require("../middleware/auth");

const router = express.Router();

/**
 * @swagger
 * /api/reviews/{targetModel}/{targetId}:
 *   get:
 *     summary: Get reviews for a guide or itinerary
 *     tags: [Reviews]
 *     parameters:
 *       - in: path
 *         name: targetModel
 *         required: true
 *         schema:
 *           type: string
 *           enum: [Guide, Itinerary]
 *       - in: path
 *         name: targetId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: tags
 *         schema:
 *           type: string
 *         description: Filter by tags (comma separated)
 *     responses:
 *       200:
 *         description: List of reviews
 */
router.get("/:targetModel/:targetId", async (req, res) => {
    try {
        const { targetModel, targetId } = req.params;
        const { tags } = req.query;

        let query = { targetModel, targetId };

        if (tags) {
            const tagArray = tags.split(",").map(t => t.trim());
            query.tags = { $in: tagArray };
        }

        const reviews = await Review.find(query)
            .populate("user", "username profilePicture")
            .sort({ createdAt: -1 });

        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/reviews:
 *   post:
 *     summary: Create a review
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - targetModel
 *               - targetId
 *               - rating
 *               - comment
 *             properties:
 *               targetModel:
 *                 type: string
 *                 enum: [Guide, Itinerary]
 *               targetId:
 *                 type: string
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *               comment:
 *                 type: string
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Review created
 *       400:
 *         description: Already reviewed
 */
router.post("/", auth, async (req, res) => {
    try {
        const { targetModel, targetId, rating, comment, tags } = req.body;

        // Check if user already reviewed
        const existingReview = await Review.findOne({
            user: req.user._id,
            targetId,
        });

        if (existingReview) {
            return res.status(400).json({ message: "You have already reviewed this" });
        }

        const review = new Review({
            user: req.user._id,
            targetModel,
            targetId,
            rating,
            comment,
            tags: tags || [],
        });

        await review.save();

        // Update average rating for guides
        if (targetModel === "Guide") {
            const reviews = await Review.find({ targetModel: "Guide", targetId });
            const avgRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
            await Guide.findByIdAndUpdate(targetId, { averageRating: avgRating });
        }

        const populatedReview = await Review.findById(review._id)
            .populate("user", "username profilePicture");

        res.status(201).json(populatedReview);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/reviews/{id}:
 *   delete:
 *     summary: Delete own review
 *     tags: [Reviews]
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
 *         description: Review deleted
 */
router.delete("/:id", auth, async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({ message: "Review not found" });
        }

        if (review.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized" });
        }

        const { targetModel, targetId } = review;
        await Review.findByIdAndDelete(req.params.id);

        // Update average rating for guides
        if (targetModel === "Guide") {
            const reviews = await Review.find({ targetModel: "Guide", targetId });
            const avgRating = reviews.length > 0
                ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
                : 0;
            await Guide.findByIdAndUpdate(targetId, { averageRating: avgRating });
        }

        res.json({ message: "Review deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/reviews/{id}:
 *   put:
 *     summary: Update own review
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               rating:
 *                 type: number
 *               comment:
 *                 type: string
 *               tags:
 *                 type: array
 *     responses:
 *       200:
 *         description: Review updated
 */
router.put("/:id", auth, async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({ message: "Review not found" });
        }

        if (review.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        const { rating, comment, tags } = req.body;
        review.rating = rating || review.rating;
        review.comment = comment || review.comment;
        review.tags = tags || review.tags;

        await review.save();

        // Update average rating for guides
        if (review.targetModel === "Guide") {
            const reviews = await Review.find({ targetModel: "Guide", targetId: review.targetId });
            const avgRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
            await Guide.findByIdAndUpdate(review.targetId, { averageRating: avgRating });
        }

        const populatedReview = await Review.findById(review._id)
            .populate("user", "username profilePicture");

        res.json(populatedReview);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
