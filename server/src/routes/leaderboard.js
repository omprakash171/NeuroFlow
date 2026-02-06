const router = require("express").Router();
const { User } = require("../models");
const { authenticate, optionalAuth } = require("../middleware/auth");
const { sequelize } = require("../models");

// ─── GET /api/leaderboard ───────────────────────────────
router.get("/", optionalAuth, async (req, res, next) => {
  try {
    const type = req.query.type || "xp"; // xp, level, streak, productivity
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const page = parseInt(req.query.page) || 1;

    let orderField;
    switch (type) {
      case "level":
        orderField = "level";
        break;
      case "streak":
        orderField = "streak_days";
        break;
      case "productivity":
        orderField = "productivity_score";
        break;
      default:
        orderField = "xp";
    }

    const { count, rows } = await User.findAndCountAll({
      attributes: [
        "id",
        "username",
        "display_name",
        "avatar_url",
        "level",
        "xp",
        "streak_days",
        "productivity_score",
        "is_anonymous",
      ],
      where: { is_active: true },
      order: [[orderField, "DESC"]],
      limit,
      offset: (page - 1) * limit,
    });

    const leaderboard = rows.map((user, index) => ({
      rank: (page - 1) * limit + index + 1,
      user: user.is_anonymous
        ? { id: user.id, username: "Anonymous", level: user.level, xp: user.xp }
        : {
            id: user.id,
            username: user.username,
            display_name: user.display_name,
            avatar_url: user.avatar_url,
            level: user.level,
            xp: user.xp,
            streak_days: user.streak_days,
            productivity_score: user.productivity_score,
          },
      isCurrentUser: req.userId ? user.id === req.userId : false,
    }));

    // Get current user's rank
    let myRank = null;
    if (req.userId) {
      const allUsers = await User.findAll({
        attributes: ["id"],
        where: { is_active: true },
        order: [[orderField, "DESC"]],
      });
      myRank = allUsers.findIndex((u) => u.id === req.userId) + 1;
    }

    res.json({
      success: true,
      data: {
        leaderboard,
        myRank,
        type,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
