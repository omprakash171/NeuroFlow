const router = require("express").Router();
const { Op } = require("sequelize");
const {
  User,
  SocialConnection,
  UserSkill,
  Skill,
  CollabRoom,
  CollabMember,
} = require("../models");
const { authenticate } = require("../middleware/auth");
const { AppError } = require("../middleware/errorHandler");
const { body } = require("express-validator");
const { validate, uuidParam } = require("../middleware/validators");

// ─── GET /api/social/connections ────────────────────────
router.get("/connections", authenticate, async (req, res, next) => {
  try {
    const connections = await SocialConnection.findAll({
      where: {
        [Op.or]: [{ requester_id: req.userId }, { receiver_id: req.userId }],
        status: "accepted",
      },
      include: [
        {
          model: User,
          as: "requester",
          attributes: [
            "id",
            "username",
            "display_name",
            "avatar_url",
            "level",
            "is_anonymous",
          ],
        },
        {
          model: User,
          as: "receiver",
          attributes: [
            "id",
            "username",
            "display_name",
            "avatar_url",
            "level",
            "is_anonymous",
          ],
        },
      ],
    });

    const peers = connections.map((c) => {
      const peer = c.requester_id === req.userId ? c.receiver : c.requester;
      return {
        connection_id: c.id,
        user: peer.is_anonymous
          ? { id: peer.id, username: "Anonymous", level: peer.level }
          : peer,
        type: c.connection_type,
        match_score: c.match_score,
      };
    });

    res.json({ success: true, data: { connections: peers } });
  } catch (error) {
    next(error);
  }
});

// ─── POST /api/social/connect ───────────────────────────
router.post(
  "/connect",
  authenticate,
  [
    body("receiver_id").isUUID(4),
    body("connection_type")
      .optional()
      .isIn(["peer", "mentor", "mentee", "collaborator"]),
  ],
  validate,
  async (req, res, next) => {
    try {
      if (req.body.receiver_id === req.userId) {
        throw new AppError("Cannot connect with yourself", 400);
      }

      const existing = await SocialConnection.findOne({
        where: {
          [Op.or]: [
            { requester_id: req.userId, receiver_id: req.body.receiver_id },
            { requester_id: req.body.receiver_id, receiver_id: req.userId },
          ],
        },
      });

      if (existing) throw new AppError("Connection already exists", 409);

      const connection = await SocialConnection.create({
        requester_id: req.userId,
        receiver_id: req.body.receiver_id,
        connection_type: req.body.connection_type || "peer",
      });

      res.status(201).json({ success: true, data: { connection } });
    } catch (error) {
      next(error);
    }
  },
);

// ─── PUT /api/social/connections/:id/accept ─────────────
router.put(
  "/connections/:id/accept",
  authenticate,
  uuidParam(),
  validate,
  async (req, res, next) => {
    try {
      const connection = await SocialConnection.findOne({
        where: {
          id: req.params.id,
          receiver_id: req.userId,
          status: "pending",
        },
      });
      if (!connection) throw new AppError("Connection request not found", 404);

      connection.status = "accepted";
      await connection.save();

      res.json({ success: true, data: { connection } });
    } catch (error) {
      next(error);
    }
  },
);

// ─── GET /api/social/skill-matches ──────────────────────
router.get("/skill-matches", authenticate, async (req, res, next) => {
  try {
    // Get user's target skills
    const mySkills = await UserSkill.findAll({
      where: { user_id: req.userId },
      include: [{ model: Skill, as: "skill" }],
    });

    const mySkillIds = mySkills.map((s) => s.skill_id);

    // Find users with complementary skills
    const matches = await UserSkill.findAll({
      where: {
        user_id: { [Op.ne]: req.userId },
        skill_id: { [Op.in]: mySkillIds },
        proficiency: { [Op.gte]: 50 },
      },
      include: [{ model: Skill, as: "skill" }],
      limit: 20,
    });

    // Group by user and calculate match score
    const userMatches = {};
    matches.forEach((m) => {
      if (!userMatches[m.user_id]) {
        userMatches[m.user_id] = { user_id: m.user_id, skills: [], score: 0 };
      }
      userMatches[m.user_id].skills.push({
        name: m.skill.name,
        proficiency: m.proficiency,
      });
      userMatches[m.user_id].score += m.proficiency;
    });

    // Get user details
    const userIds = Object.keys(userMatches);
    const users = await User.findAll({
      where: { id: { [Op.in]: userIds } },
      attributes: [
        "id",
        "username",
        "display_name",
        "avatar_url",
        "level",
        "is_anonymous",
      ],
    });

    const results = users
      .map((u) => ({
        user: u.is_anonymous
          ? { id: u.id, username: "Anonymous", level: u.level }
          : u,
        ...userMatches[u.id],
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    res.json({ success: true, data: { matches: results } });
  } catch (error) {
    next(error);
  }
});

// ─── Collab Rooms ───────────────────────────────────────

// GET /api/social/rooms
router.get("/rooms", authenticate, async (req, res, next) => {
  try {
    const rooms = await CollabRoom.findAll({
      where: { is_active: true },
      include: [
        {
          model: CollabMember,
          as: "members",
          include: [
            {
              model: User,
              as: "user",
              attributes: [
                "id",
                "username",
                "display_name",
                "avatar_url",
                "level",
              ],
            },
          ],
        },
      ],
      order: [["created_at", "DESC"]],
      limit: 20,
    });

    res.json({ success: true, data: { rooms } });
  } catch (error) {
    next(error);
  }
});

// POST /api/social/rooms
router.post(
  "/rooms",
  authenticate,
  [
    body("name").isLength({ min: 1, max: 200 }),
    body("topic").optional().isString(),
    body("is_anonymous").optional().isBoolean(),
    body("max_members").optional().isInt({ min: 2, max: 50 }),
  ],
  validate,
  async (req, res, next) => {
    try {
      const room = await CollabRoom.create({
        ...req.body,
        creator_id: req.userId,
      });

      // Add creator as owner
      await CollabMember.create({
        room_id: room.id,
        user_id: req.userId,
        role: "owner",
      });

      res.status(201).json({ success: true, data: { room } });
    } catch (error) {
      next(error);
    }
  },
);

// POST /api/social/rooms/:id/join
router.post(
  "/rooms/:id/join",
  authenticate,
  uuidParam(),
  validate,
  async (req, res, next) => {
    try {
      const room = await CollabRoom.findByPk(req.params.id, {
        include: [{ model: CollabMember, as: "members" }],
      });
      if (!room || !room.is_active) throw new AppError("Room not found", 404);

      if (room.members.length >= room.max_members) {
        throw new AppError("Room is full", 400);
      }

      const existing = room.members.find((m) => m.user_id === req.userId);
      if (existing) throw new AppError("Already a member", 409);

      const member = await CollabMember.create({
        room_id: room.id,
        user_id: req.userId,
        role: "member",
      });

      res.json({ success: true, data: { member } });
    } catch (error) {
      next(error);
    }
  },
);

module.exports = router;
