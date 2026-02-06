const router = require("express").Router();
const { authenticate } = require("../middleware/auth");
const TaskPrioritizer = require("../ai/TaskPrioritizer");
const BurnoutDetector = require("../ai/BurnoutDetector");
const HabitPredictor = require("../ai/HabitPredictor");
const LearningPathGenerator = require("../ai/LearningPathGenerator");
const ResumeOptimizer = require("../ai/ResumeOptimizer");

// ─── POST /api/ai/prioritize-tasks ──────────────────────
router.post("/prioritize-tasks", authenticate, async (req, res, next) => {
  try {
    const result = await TaskPrioritizer.prioritize(req.userId);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// ─── GET /api/ai/burnout-check ──────────────────────────
router.get("/burnout-check", authenticate, async (req, res, next) => {
  try {
    const result = await BurnoutDetector.analyze(req.userId);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// ─── GET /api/ai/habit-predictions ──────────────────────
router.get("/habit-predictions", authenticate, async (req, res, next) => {
  try {
    const result = await HabitPredictor.predict(req.userId);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// ─── POST /api/ai/generate-learning-path ────────────────
router.post("/generate-learning-path", authenticate, async (req, res, next) => {
  try {
    const { target_role, current_skills, difficulty } = req.body;
    const result = await LearningPathGenerator.generate(
      req.userId,
      target_role,
      current_skills,
      difficulty,
    );
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// ─── POST /api/ai/optimize-resume ───────────────────────
router.post("/optimize-resume", authenticate, async (req, res, next) => {
  try {
    const result = await ResumeOptimizer.optimize(req.userId);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// ─── GET /api/ai/insights ──────────────────────────────
router.get("/insights", authenticate, async (req, res, next) => {
  try {
    const [burnout, habits, tasks] = await Promise.all([
      BurnoutDetector.analyze(req.userId),
      HabitPredictor.predict(req.userId),
      TaskPrioritizer.prioritize(req.userId),
    ]);

    const insights = [];

    if (burnout.risk > 0.6) {
      insights.push({
        type: "warning",
        category: "burnout",
        title: "Burnout Risk Detected",
        message: burnout.recommendation,
        severity: burnout.risk > 0.8 ? "high" : "medium",
      });
    }

    if (habits.predictions?.length > 0) {
      const atRisk = habits.predictions.filter((p) => p.probability < 0.4);
      if (atRisk.length > 0) {
        insights.push({
          type: "info",
          category: "habits",
          title: "Habit Attention Needed",
          message: `${atRisk.length} habit(s) at risk of breaking streak. Consider adjusting your schedule.`,
          severity: "low",
        });
      }
    }

    if (tasks.prioritized?.length > 0) {
      const urgent = tasks.prioritized.filter((t) => t.ai_priority_score > 80);
      if (urgent.length > 0) {
        insights.push({
          type: "action",
          category: "tasks",
          title: "High Priority Tasks",
          message: `${urgent.length} task(s) need immediate attention based on deadline and importance analysis.`,
          severity: "medium",
        });
      }
    }

    // Add positive insight
    if (
      burnout.risk < 0.3 &&
      habits.predictions?.every((p) => p.probability > 0.7)
    ) {
      insights.push({
        type: "success",
        category: "general",
        title: "You're on Fire! 🔥",
        message: "Your productivity is excellent. Keep up the momentum!",
        severity: "positive",
      });
    }

    res.json({ success: true, data: { insights } });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
