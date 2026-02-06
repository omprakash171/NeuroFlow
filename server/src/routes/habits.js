const router = require("express").Router();
const { Op } = require("sequelize");
const { Habit, HabitLog, User, AnalyticsEvent } = require("../models");
const { authenticate } = require("../middleware/auth");
const { habitRules, validate, uuidParam } = require("../middleware/validators");
const { AppError } = require("../middleware/errorHandler");

// ─── GET /api/habits ────────────────────────────────────
router.get("/", authenticate, async (req, res, next) => {
  try {
    const habits = await Habit.findAll({
      where: { user_id: req.userId, is_active: true },
      include: [
        {
          model: HabitLog,
          as: "logs",
          limit: 30,
          order: [["completed_at", "DESC"]],
        },
      ],
      order: [["created_at", "ASC"]],
    });

    res.json({ success: true, data: { habits } });
  } catch (error) {
    next(error);
  }
});

// ─── POST /api/habits ───────────────────────────────────
router.post("/", authenticate, habitRules, validate, async (req, res, next) => {
  try {
    const habit = await Habit.create({
      ...req.body,
      user_id: req.userId,
    });

    await AnalyticsEvent.create({
      user_id: req.userId,
      event_type: "habit_created",
      category: "habits",
      event_data: { habit_id: habit.id },
    });

    res.status(201).json({ success: true, data: { habit } });
  } catch (error) {
    next(error);
  }
});

// ─── POST /api/habits/:id/log ───────────────────────────
router.post(
  "/:id/log",
  authenticate,
  uuidParam(),
  validate,
  async (req, res, next) => {
    try {
      const habit = await Habit.findOne({
        where: { id: req.params.id, user_id: req.userId },
      });
      if (!habit) throw new AppError("Habit not found", 404);

      // Check if already logged today
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const existingLog = await HabitLog.findOne({
        where: {
          habit_id: habit.id,
          user_id: req.userId,
          completed_at: { [Op.between]: [today, tomorrow] },
        },
      });

      if (existingLog) {
        throw new AppError("Habit already logged today", 409);
      }

      // Create log
      const log = await HabitLog.create({
        habit_id: habit.id,
        user_id: req.userId,
        value: req.body.value || 1,
        note: req.body.note,
        mood: req.body.mood,
        energy_before: req.body.energy_before,
        energy_after: req.body.energy_after,
      });

      // Update streak
      habit.current_streak += 1;
      habit.total_completions += 1;
      if (habit.current_streak > habit.best_streak) {
        habit.best_streak = habit.current_streak;
      }
      await habit.save();

      // Award XP
      const user = await User.findByPk(req.userId);
      const xpResult = await user.addXP(habit.xp_per_completion);

      // Track analytics
      await AnalyticsEvent.create({
        user_id: req.userId,
        event_type: "habit_completed",
        category: "habits",
        value: habit.xp_per_completion,
        event_data: { habit_id: habit.id, streak: habit.current_streak },
      });

      res.json({
        success: true,
        data: {
          log,
          habit,
          xp: xpResult,
          message: `+${habit.xp_per_completion} XP! Streak: ${habit.current_streak} days 🔥`,
        },
      });
    } catch (error) {
      next(error);
    }
  },
);

// ─── PUT /api/habits/:id ────────────────────────────────
router.put(
  "/:id",
  authenticate,
  uuidParam(),
  validate,
  async (req, res, next) => {
    try {
      const habit = await Habit.findOne({
        where: { id: req.params.id, user_id: req.userId },
      });
      if (!habit) throw new AppError("Habit not found", 404);

      await habit.update(req.body);
      res.json({ success: true, data: { habit } });
    } catch (error) {
      next(error);
    }
  },
);

// ─── DELETE /api/habits/:id ─────────────────────────────
router.delete(
  "/:id",
  authenticate,
  uuidParam(),
  validate,
  async (req, res, next) => {
    try {
      const habit = await Habit.findOne({
        where: { id: req.params.id, user_id: req.userId },
      });
      if (!habit) throw new AppError("Habit not found", 404);

      habit.is_active = false;
      await habit.save();
      res.json({ success: true, message: "Habit archived" });
    } catch (error) {
      next(error);
    }
  },
);

// ─── GET /api/habits/heatmap ────────────────────────────
router.get("/heatmap/data", authenticate, async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 365;
    const since = new Date();
    since.setDate(since.getDate() - days);

    const logs = await HabitLog.findAll({
      where: {
        user_id: req.userId,
        completed_at: { [Op.gte]: since },
      },
      attributes: ["completed_at", "value", "habit_id"],
      order: [["completed_at", "ASC"]],
    });

    // Group by date
    const heatmap = {};
    logs.forEach((log) => {
      const date = log.completed_at.toISOString().split("T")[0];
      if (!heatmap[date]) heatmap[date] = 0;
      heatmap[date] += log.value;
    });

    res.json({ success: true, data: { heatmap } });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
