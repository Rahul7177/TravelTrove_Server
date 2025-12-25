const express = require("express");
const User = require("../models/User");
const { auth } = require("../middleware/auth");

const router = express.Router();

/**
 * @swagger
 * /api/users/save-guide/{id}:
 *   post:
 *     summary: Save or unsave a guide
 *     tags: [Users]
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
 *         description: Guide saved/unsaved
 */
router.post("/save-guide/:id", auth, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const guideId = req.params.id;

        const index = user.savedGuides.indexOf(guideId);
        if (index > -1) {
            user.savedGuides.splice(index, 1);
            await user.save();
            res.json({ saved: false, message: "Guide removed from saved" });
        } else {
            user.savedGuides.push(guideId);
            await user.save();
            res.json({ saved: true, message: "Guide saved" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/users/save-itinerary/{id}:
 *   post:
 *     summary: Save or unsave an itinerary
 *     tags: [Users]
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
 *         description: Itinerary saved/unsaved
 */
router.post("/save-itinerary/:id", auth, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const itineraryId = req.params.id;

        const index = user.savedItineraries.indexOf(itineraryId);
        if (index > -1) {
            user.savedItineraries.splice(index, 1);
            await user.save();
            res.json({ saved: false, message: "Itinerary removed from saved" });
        } else {
            user.savedItineraries.push(itineraryId);
            await user.save();
            res.json({ saved: true, message: "Itinerary saved" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/users/saved:
 *   get:
 *     summary: Get saved guides and itineraries
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Saved items
 */
router.get("/saved", auth, async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate("savedGuides")
            .populate({
                path: "savedItineraries",
                populate: { path: "creator", select: "username" }
            });

        res.json({
            savedGuides: user.savedGuides,
            savedItineraries: user.savedItineraries,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/users/profile:
 *   put:
 *     summary: Update user profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               bio:
 *                 type: string
 *               profilePicture:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.put("/profile", auth, async (req, res) => {
    try {
        const { bio, profilePicture } = req.body;
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { bio, profilePicture },
            { new: true }
        ).select("-password");
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
