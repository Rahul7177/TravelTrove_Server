const express = require("express");
const crypto = require("crypto");
const Group = require("../models/Group");
const User = require("../models/User");
const { auth } = require("../middleware/auth");

const router = express.Router();

/**
 * @swagger
 * /api/groups:
 *   get:
 *     summary: Get all public groups
 *     tags: [Groups]
 *     responses:
 *       200:
 *         description: List of public groups
 */
router.get("/", async (req, res) => {
    try {
        const groups = await Group.find({ private: false })
            .populate("creator", "username")
            .sort({ createdAt: -1 });
        res.json(groups);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/groups/all:
 *   get:
 *     summary: Get all groups including private
 *     tags: [Groups]
 *     responses:
 *       200:
 *         description: All groups
 */
router.get("/all", async (req, res) => {
    try {
        const groups = await Group.find()
            .populate("creator", "username")
            .sort({ createdAt: -1 });
        res.json(groups);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/groups/my:
 *   get:
 *     summary: Get groups user is a member of
 *     tags: [Groups]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User's groups
 */
router.get("/my", auth, async (req, res) => {
    try {
        const groups = await Group.find({
            $or: [{ creator: req.user._id }, { members: req.user._id }]
        })
            .populate("creator", "username")
            .sort({ createdAt: -1 });
        res.json(groups);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/groups/{id}:
 *   get:
 *     summary: Get group by ID
 *     tags: [Groups]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Group details
 */
router.get("/:id", async (req, res) => {
    try {
        const group = await Group.findById(req.params.id)
            .populate("creator", "username profilePicture")
            .populate("members", "username profilePicture")
            .populate("posts.author", "username profilePicture");

        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

        res.json(group);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/groups:
 *   post:
 *     summary: Create a new group
 *     tags: [Groups]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               private:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Group created
 */
router.post("/", auth, async (req, res) => {
    try {
        const { name, description, private: isPrivate } = req.body;

        const group = new Group({
            name,
            description,
            creator: req.user._id,
            members: [req.user._id],
            private: isPrivate || false,
            inviteCode: isPrivate ? crypto.randomBytes(6).toString("hex") : undefined,
        });

        await group.save();

        // Add group to user's joined groups
        await User.findByIdAndUpdate(req.user._id, {
            $push: { joinedGroups: group._id }
        });

        res.status(201).json(group);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/groups/{id}/join:
 *   post:
 *     summary: Join a group
 *     tags: [Groups]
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
 *               inviteCode:
 *                 type: string
 *     responses:
 *       200:
 *         description: Joined group
 */
router.post("/:id/join", auth, async (req, res) => {
    try {
        const group = await Group.findById(req.params.id).select("+inviteCode");

        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

        if (group.members.includes(req.user._id)) {
            return res.status(400).json({ message: "Already a member" });
        }

        // Check invite code for private groups
        if (group.private) {
            const { inviteCode } = req.body;
            if (!inviteCode || inviteCode !== group.inviteCode) {
                return res.status(403).json({ message: "Invalid invite code. You need an invitation to join this private group." });
            }
        }

        group.members.push(req.user._id);
        await group.save();

        await User.findByIdAndUpdate(req.user._id, {
            $push: { joinedGroups: group._id }
        });

        res.json({ message: "Joined group successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/groups/{id}/leave:
 *   post:
 *     summary: Leave a group
 *     tags: [Groups]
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
 *         description: Left group
 */
router.post("/:id/leave", auth, async (req, res) => {
    try {
        const group = await Group.findById(req.params.id);

        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

        if (group.creator.toString() === req.user._id.toString()) {
            return res.status(400).json({ message: "Creator cannot leave the group" });
        }

        group.members = group.members.filter(m => m.toString() !== req.user._id.toString());
        await group.save();

        await User.findByIdAndUpdate(req.user._id, {
            $pull: { joinedGroups: group._id }
        });

        res.json({ message: "Left group successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/groups/{id}/posts:
 *   post:
 *     summary: Create a post in group
 *     tags: [Groups]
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
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *     responses:
 *       201:
 *         description: Post created
 */
router.post("/:id/posts", auth, async (req, res) => {
    try {
        const group = await Group.findById(req.params.id);

        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

        if (!group.members.includes(req.user._id)) {
            return res.status(403).json({ message: "Must be a member to post" });
        }

        group.posts.push({
            author: req.user._id,
            content: req.body.content,
        });

        await group.save();

        const updatedGroup = await Group.findById(req.params.id)
            .populate("posts.author", "username profilePicture");

        res.status(201).json(updatedGroup.posts[updatedGroup.posts.length - 1]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/groups/{id}/invite-code:
 *   get:
 *     summary: Get invite code (creator only)
 *     tags: [Groups]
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
 *         description: Invite code
 */
router.get("/:id/invite-code", auth, async (req, res) => {
    try {
        const group = await Group.findById(req.params.id).select("+inviteCode");

        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

        if (group.creator.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Only creator can view invite code" });
        }

        res.json({ inviteCode: group.inviteCode });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/groups/{id}:
 *   put:
 *     summary: Update a group (creator only)
 *     tags: [Groups]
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
 *         description: Group updated
 */
router.put("/:id", auth, async (req, res) => {
    try {
        const group = await Group.findById(req.params.id);

        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

        if (group.creator.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Only creator can update group" });
        }

        const { name, description, private: isPrivate } = req.body;

        // If changing to private and no invite code exists, generate one
        if (isPrivate && !group.inviteCode) {
            group.inviteCode = crypto.randomBytes(6).toString("hex");
        }

        group.name = name || group.name;
        group.description = description || group.description;
        group.private = isPrivate !== undefined ? isPrivate : group.private;

        await group.save();
        res.json(group);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @swagger
 * /api/groups/{id}:
 *   delete:
 *     summary: Delete a group (creator only)
 *     tags: [Groups]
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
 *         description: Group deleted
 */
router.delete("/:id", auth, async (req, res) => {
    try {
        const group = await Group.findById(req.params.id);

        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

        if (group.creator.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Only creator can delete group" });
        }

        // Remove group from all members' joinedGroups
        await User.updateMany(
            { joinedGroups: group._id },
            { $pull: { joinedGroups: group._id } }
        );

        await Group.findByIdAndDelete(req.params.id);
        res.json({ message: "Group deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
