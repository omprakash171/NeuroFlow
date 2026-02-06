const router = require("express").Router();
const bcrypt = require("bcryptjs");
const { User, UserSkill, Skill } = require("../models");
const { authenticate, authorize } = require("../middleware/auth");
const { validate } = require("../middleware/validators");
const { AppError } = require("../middleware/errorHandler");
const { body } = require("express-validator");

// ─── GET /api/users/profile ─────────────────────────────
router.get("/profile", authenticate, async (req, res, next) => {
  try {
    const user = await User.findByPk(req.userId, {
      include: [
        {
          model: UserSkill,
          as: "userSkills",
          include: [{ model: Skill, as: "skill" }],
          limit: 10,
          order: [["proficiency", "DESC"]],
        },
      ],
    });
    res.json({
      success: true,
      data: {
        user: user.toSafeJSON(),
        xpForNextLevel: user.xpForNextLevel(),
      },
    });
  } catch (error) {
    next(error);
  }
});

// ─── PUT /api/users/profile ─────────────────────────────
router.put(
  "/profile",
  authenticate,
  [
    body("display_name").optional().isLength({ min: 1, max: 100 }).trim(),
    body("bio").optional().isLength({ max: 500 }),
    body("career_goal").optional().isLength({ max: 255 }),
    body("experience_level")
      .optional()
      .isIn(["beginner", "intermediate", "advanced", "expert"]),
    body("theme").optional().isIn(["dark", "light", "auto"]),
    body("timezone").optional().isString(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const allowedFields = [
        "display_name",
        "bio",
        "avatar_url",
        "career_goal",
        "experience_level",
        "theme",
        "timezone",
        "notification_prefs",
        "is_anonymous",
      ];

      const updates = {};
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      }

      await User.update(updates, { where: { id: req.userId } });
      const user = await User.findByPk(req.userId);

      res.json({
        success: true,
        data: { user: user.toSafeJSON() },
      });
    } catch (error) {
      next(error);
    }
  },
);

// ─── PUT /api/users/password ────────────────────────────
router.put(
  "/password",
  authenticate,
  [
    body("current_password").notEmpty(),
    body("new_password")
      .isLength({ min: 8 })
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
  ],
  validate,
  async (req, res, next) => {
    try {
      const user = await User.findByPk(req.userId);
      const isMatch = await bcrypt.compare(
        req.body.current_password,
        user.password_hash,
      );
      if (!isMatch) {
        throw new AppError("Current password is incorrect", 400);
      }

      const salt = await bcrypt.genSalt(12);
      user.password_hash = await bcrypt.hash(req.body.new_password, salt);
      await user.save();

      res.json({ success: true, message: "Password updated" });
    } catch (error) {
      next(error);
    }
  },
);

// ─── GET /api/users/:id/public ──────────────────────────
router.get("/:id/public", authenticate, async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: [
        "id",
        "username",
        "display_name",
        "avatar_url",
        "bio",
        "level",
        "xp",
        "career_goal",
        "is_anonymous",
      ],
    });
    if (!user) throw new AppError("User not found", 404);

    if (user.is_anonymous) {
      res.json({
        success: true,
        data: {
          user: {
            id: user.id,
            username: "Anonymous",
            level: user.level,
            xp: user.xp,
          },
        },
      });
    } else {
      res.json({ success: true, data: { user } });
    }
  } catch (error) {
    next(error);
  }
});

// ─── GET /api/users (Admin) ─────────────────────────────
router.get("/", authenticate, authorize("admin"), async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const { count, rows } = await User.findAndCountAll({
      attributes: { exclude: ["password_hash"] },
      limit,
      offset: (page - 1) * limit,
      order: [["created_at", "DESC"]],
    });

    res.json({
      success: true,
      data: {
        users: rows,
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
