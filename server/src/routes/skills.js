const router = require("express").Router();
const {
  Skill,
  UserSkill,
  User,
  LearningPath,
  LearningStep,
  AnalyticsEvent,
} = require("../models");
const { authenticate } = require("../middleware/auth");
const { validate, uuidParam } = require("../middleware/validators");
const { AppError } = require("../middleware/errorHandler");
const { body } = require("express-validator");

// ─── GET /api/skills (All available skills) ─────────────
router.get("/", authenticate, async (req, res, next) => {
  try {
    const { category } = req.query;
    const where = {};
    if (category) where.category = category;

    const skills = await Skill.findAll({
      where,
      order: [["demand_score", "DESC"]],
    });
    res.json({ success: true, data: { skills } });
  } catch (error) {
    next(error);
  }
});

// ─── GET /api/skills/my (User's skills) ─────────────────
router.get("/my", authenticate, async (req, res, next) => {
  try {
    const userSkills = await UserSkill.findAll({
      where: { user_id: req.userId },
      include: [{ model: Skill, as: "skill" }],
      order: [["proficiency", "DESC"]],
    });
    res.json({ success: true, data: { skills: userSkills } });
  } catch (error) {
    next(error);
  }
});

// ─── POST /api/skills/add ───────────────────────────────
router.post(
  "/add",
  authenticate,
  [body("skill_id").isUUID(4), body("is_target").optional().isBoolean()],
  validate,
  async (req, res, next) => {
    try {
      const skill = await Skill.findByPk(req.body.skill_id);
      if (!skill) throw new AppError("Skill not found", 404);

      const [userSkill, created] = await UserSkill.findOrCreate({
        where: { user_id: req.userId, skill_id: skill.id },
        defaults: {
          user_id: req.userId,
          skill_id: skill.id,
          is_target: req.body.is_target || false,
        },
      });

      if (!created) throw new AppError("Skill already added", 409);

      await AnalyticsEvent.create({
        user_id: req.userId,
        event_type: "skill_added",
        category: "skills",
        event_data: { skill_id: skill.id, skill_name: skill.name },
      });

      res.status(201).json({ success: true, data: { userSkill } });
    } catch (error) {
      next(error);
    }
  },
);

// ─── PUT /api/skills/:id/progress ───────────────────────
router.put(
  "/:id/progress",
  authenticate,
  uuidParam(),
  [
    body("hours").optional().isFloat({ min: 0 }),
    body("proficiency_delta").optional().isFloat({ min: 0, max: 100 }),
  ],
  validate,
  async (req, res, next) => {
    try {
      const userSkill = await UserSkill.findOne({
        where: { skill_id: req.params.id, user_id: req.userId },
        include: [{ model: Skill, as: "skill" }],
      });
      if (!userSkill) throw new AppError("Skill not tracked", 404);

      if (req.body.hours) {
        userSkill.hours_practiced += req.body.hours;
      }
      if (req.body.proficiency_delta) {
        userSkill.proficiency = Math.min(
          100,
          userSkill.proficiency + req.body.proficiency_delta,
        );
      }
      userSkill.last_practiced_at = new Date();
      await userSkill.save();

      // Award XP for practice
      const user = await User.findByPk(req.userId);
      const xp = Math.round((req.body.hours || 0.5) * 10);
      const xpResult = await user.addXP(xp);

      res.json({
        success: true,
        data: {
          userSkill,
          xp: xpResult,
          message: `+${xp} XP for practicing ${userSkill.skill.name}!`,
        },
      });
    } catch (error) {
      next(error);
    }
  },
);

// ─── Learning Paths ─────────────────────────────────────

// GET /api/skills/paths (User's learning paths)
router.get("/paths", authenticate, async (req, res, next) => {
  try {
    const paths = await LearningPath.findAll({
      where: { user_id: req.userId },
      include: [
        { model: LearningStep, as: "steps", order: [["order_index", "ASC"]] },
      ],
      order: [["created_at", "DESC"]],
    });
    res.json({ success: true, data: { paths } });
  } catch (error) {
    next(error);
  }
});

// POST /api/skills/paths
router.post(
  "/paths",
  authenticate,
  [
    body("title").isLength({ min: 1, max: 255 }),
    body("target_role").optional().isString(),
    body("difficulty")
      .optional()
      .isIn(["beginner", "intermediate", "advanced", "expert"]),
  ],
  validate,
  async (req, res, next) => {
    try {
      const path = await LearningPath.create({
        ...req.body,
        user_id: req.userId,
      });
      res.status(201).json({ success: true, data: { path } });
    } catch (error) {
      next(error);
    }
  },
);

// POST /api/skills/paths/:id/steps
router.post(
  "/paths/:id/steps",
  authenticate,
  uuidParam(),
  [
    body("title").isLength({ min: 1, max: 255 }),
    body("resource_type")
      .optional()
      .isIn([
        "article",
        "video",
        "course",
        "project",
        "exercise",
        "book",
        "other",
      ]),
    body("estimated_hours").optional().isFloat({ min: 0.1 }),
  ],
  validate,
  async (req, res, next) => {
    try {
      const path = await LearningPath.findOne({
        where: { id: req.params.id, user_id: req.userId },
      });
      if (!path) throw new AppError("Learning path not found", 404);

      const stepCount = await LearningStep.count({
        where: { path_id: path.id },
      });

      const step = await LearningStep.create({
        ...req.body,
        path_id: path.id,
        order_index: stepCount,
      });

      res.status(201).json({ success: true, data: { step } });
    } catch (error) {
      next(error);
    }
  },
);

// PUT /api/skills/paths/steps/:id/complete
router.put(
  "/paths/steps/:id/complete",
  authenticate,
  uuidParam(),
  validate,
  async (req, res, next) => {
    try {
      const step = await LearningStep.findByPk(req.params.id, {
        include: [{ model: LearningPath, as: "path" }],
      });
      if (!step || step.path.user_id !== req.userId) {
        throw new AppError("Step not found", 404);
      }

      step.is_completed = true;
      step.completed_at = new Date();
      await step.save();

      // Update path progress
      const totalSteps = await LearningStep.count({
        where: { path_id: step.path_id },
      });
      const completedSteps = await LearningStep.count({
        where: { path_id: step.path_id, is_completed: true },
      });
      const progress = Math.round((completedSteps / totalSteps) * 100);

      const path = step.path;
      path.progress = progress;
      if (progress === 100) path.status = "completed";
      await path.save();

      // Award XP
      const user = await User.findByPk(req.userId);
      let xp = step.xp_reward;
      if (progress === 100) xp += path.xp_reward; // Bonus for completing path
      const xpResult = await user.addXP(xp);

      res.json({
        success: true,
        data: {
          step,
          path: { progress, status: path.status },
          xp: xpResult,
          message:
            progress === 100
              ? `🎉 Path completed! +${xp} XP!`
              : `+${xp} XP! Progress: ${progress}%`,
        },
      });
    } catch (error) {
      next(error);
    }
  },
);

module.exports = router;
