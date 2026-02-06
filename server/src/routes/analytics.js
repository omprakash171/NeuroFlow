const router = require("express").Router();
const { Op, fn, col, literal } = require("sequelize");
const {
  AnalyticsEvent,
  DailySnapshot,
  Task,
  Habit,
  HabitLog,
  UserSkill,
} = require("../models");
const { authenticate } = require("../middleware/auth");

// ─── GET /api/analytics/dashboard ───────────────────────
router.get("/dashboard", authenticate, async (req, res, next) => {
  try {
    const userId = req.userId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const monthAgo = new Date(today);
    monthAgo.setDate(monthAgo.getDate() - 30);

    // Parallel queries for performance
    const [
      tasksToday,
      tasksWeek,
      habitsToday,
      totalSkills,
      weekSnapshots,
      recentEvents,
    ] = await Promise.all([
      Task.count({
        where: {
          user_id: userId,
          status: "done",
          completed_at: { [Op.gte]: today },
        },
      }),
      Task.count({
        where: {
          user_id: userId,
          status: "done",
          completed_at: { [Op.gte]: weekAgo },
        },
      }),
      HabitLog.count({
        where: { user_id: userId, completed_at: { [Op.gte]: today } },
      }),
      UserSkill.count({ where: { user_id: userId } }),
      DailySnapshot.findAll({
        where: { user_id: userId, date: { [Op.gte]: weekAgo } },
        order: [["date", "ASC"]],
      }),
      AnalyticsEvent.findAll({
        where: { user_id: userId, timestamp: { [Op.gte]: weekAgo } },
        order: [["timestamp", "DESC"]],
        limit: 50,
      }),
    ]);

    // Compute productivity trend
    const productivityTrend = weekSnapshots.map((s) => ({
      date: s.date,
      score: s.productivity_score,
      tasks: s.tasks_completed,
      habits: s.habits_completed,
      focusMinutes: s.focus_minutes,
      xp: s.xp_earned,
    }));

    // Compute category breakdown from recent events
    const categoryBreakdown = {};
    recentEvents.forEach((e) => {
      const cat = e.category || "other";
      if (!categoryBreakdown[cat]) categoryBreakdown[cat] = 0;
      categoryBreakdown[cat]++;
    });

    res.json({
      success: true,
      data: {
        today: {
          tasksCompleted: tasksToday,
          habitsCompleted: habitsToday,
        },
        week: {
          tasksCompleted: tasksWeek,
        },
        totalSkills,
        productivityTrend,
        categoryBreakdown,
        recentActivity: recentEvents.slice(0, 10).map((e) => ({
          type: e.event_type,
          category: e.category,
          timestamp: e.timestamp,
          data: e.event_data,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});

// ─── GET /api/analytics/heatmap ─────────────────────────
router.get("/heatmap", authenticate, async (req, res, next) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);

    const snapshots = await DailySnapshot.findAll({
      where: {
        user_id: req.userId,
        date: { [Op.between]: [startDate, endDate] },
      },
      attributes: [
        "date",
        "productivity_score",
        "tasks_completed",
        "habits_completed",
        "xp_earned",
      ],
      order: [["date", "ASC"]],
    });

    const heatmapData = snapshots.map((s) => ({
      date: s.date,
      value: s.productivity_score,
      tasks: s.tasks_completed,
      habits: s.habits_completed,
      xp: s.xp_earned,
    }));

    res.json({ success: true, data: { heatmap: heatmapData, year } });
  } catch (error) {
    next(error);
  }
});

// ─── GET /api/analytics/growth ──────────────────────────
router.get("/growth", authenticate, async (req, res, next) => {
  try {
    const period = req.query.period || "30"; // days
    const since = new Date();
    since.setDate(since.getDate() - parseInt(period));

    const snapshots = await DailySnapshot.findAll({
      where: { user_id: req.userId, date: { [Op.gte]: since } },
      order: [["date", "ASC"]],
    });

    // Calculate growth metrics
    const totalXP = snapshots.reduce((sum, s) => sum + s.xp_earned, 0);
    const totalTasks = snapshots.reduce((sum, s) => sum + s.tasks_completed, 0);
    const totalHabits = snapshots.reduce(
      (sum, s) => sum + s.habits_completed,
      0,
    );
    const avgProductivity =
      snapshots.length > 0
        ? snapshots.reduce((sum, s) => sum + s.productivity_score, 0) /
          snapshots.length
        : 0;

    res.json({
      success: true,
      data: {
        period: parseInt(period),
        totalXP,
        totalTasks,
        totalHabits,
        avgProductivity: Math.round(avgProductivity * 10) / 10,
        dailyData: snapshots,
      },
    });
  } catch (error) {
    next(error);
  }
});

// ─── POST /api/analytics/track ──────────────────────────
router.post("/track", authenticate, async (req, res, next) => {
  try {
    const event = await AnalyticsEvent.create({
      user_id: req.userId,
      event_type: req.body.event_type,
      category: req.body.category,
      value: req.body.value,
      event_data: req.body.event_data || {},
      session_id: req.body.session_id,
    });

    res.json({ success: true, data: { event_id: event.id } });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
