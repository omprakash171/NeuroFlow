const router = require("express").Router();
const { Achievement, UserAchievement, User } = require("../models");
const { authenticate } = require("../middleware/auth");
const { AppError } = require("../middleware/errorHandler");

// ─── GET /api/achievements (All achievements) ───────────
router.get("/", authenticate, async (req, res, next) => {
  try {
    const achievements = await Achievement.findAll({
      order: [
        ["tier", "ASC"],
        ["requirement_value", "ASC"],
      ],
    });

    const userAchievements = await UserAchievement.findAll({
      where: { user_id: req.userId },
    });

    const unlockedIds = new Set(
      userAchievements.map((ua) => ua.achievement_id),
    );
    const progressMap = {};
    userAchievements.forEach((ua) => {
      progressMap[ua.achievement_id] = {
        progress: ua.progress,
        unlocked_at: ua.unlocked_at,
        is_claimed: ua.is_claimed,
      };
    });

    const enriched = achievements.map((a) => ({
      ...a.toJSON(),
      unlocked: unlockedIds.has(a.id),
      ...(progressMap[a.id] || { progress: 0 }),
      // Hide description for hidden achievements
      ...(a.is_hidden && !unlockedIds.has(a.id)
        ? { name: "???", description: "Hidden achievement" }
        : {}),
    }));

    res.json({ success: true, data: { achievements: enriched } });
  } catch (error) {
    next(error);
  }
});

// ─── POST /api/achievements/:id/claim ───────────────────
router.post("/:id/claim", authenticate, async (req, res, next) => {
  try {
    const ua = await UserAchievement.findOne({
      where: { user_id: req.userId, achievement_id: req.params.id },
      include: [{ model: Achievement, as: "achievement" }],
    });

    if (!ua) throw new AppError("Achievement not unlocked", 404);
    if (ua.is_claimed) throw new AppError("Already claimed", 409);

    ua.is_claimed = true;
    await ua.save();

    // Award XP
    const user = await User.findByPk(req.userId);
    const xpResult = await user.addXP(ua.achievement.xp_reward);

    res.json({
      success: true,
      data: {
        achievement: ua.achievement,
        xp: xpResult,
        message: `🏆 Achievement claimed! +${ua.achievement.xp_reward} XP!`,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
