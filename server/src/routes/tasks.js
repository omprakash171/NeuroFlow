const router = require("express").Router();
const { Op } = require("sequelize");
const { Task, User, AnalyticsEvent } = require("../models");
const { authenticate } = require("../middleware/auth");
const {
  taskRules,
  validate,
  uuidParam,
  paginationRules,
} = require("../middleware/validators");
const { AppError } = require("../middleware/errorHandler");

// ─── GET /api/tasks ─────────────────────────────────────
router.get(
  "/",
  authenticate,
  paginationRules,
  validate,
  async (req, res, next) => {
    try {
      const {
        page = 1,
        limit = 20,
        sort = "ai_priority_score",
        order = "DESC",
        status,
        priority,
        category,
        search,
      } = req.query;

      const where = { user_id: req.userId };
      if (status) where.status = status;
      if (priority) where.priority = priority;
      if (category) where.category = category;
      if (search) {
        where[Op.or] = [
          { title: { [Op.like]: `%${search}%` } },
          { description: { [Op.like]: `%${search}%` } },
        ];
      }

      const { count, rows } = await Task.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: (parseInt(page) - 1) * parseInt(limit),
        order: [[sort, order.toUpperCase()]],
      });

      res.json({
        success: true,
        data: {
          tasks: rows,
          pagination: {
            total: count,
            page: parseInt(page),
            pages: Math.ceil(count / parseInt(limit)),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  },
);

// ─── POST /api/tasks ────────────────────────────────────
router.post("/", authenticate, taskRules, validate, async (req, res, next) => {
  try {
    const task = await Task.create({
      ...req.body,
      user_id: req.userId,
    });

    // Track event
    await AnalyticsEvent.create({
      user_id: req.userId,
      event_type: "task_created",
      category: "tasks",
      event_data: { task_id: task.id, priority: task.priority },
    });

    res.status(201).json({ success: true, data: { task } });
  } catch (error) {
    next(error);
  }
});

// ─── GET /api/tasks/:id ─────────────────────────────────
router.get(
  "/:id",
  authenticate,
  uuidParam(),
  validate,
  async (req, res, next) => {
    try {
      const task = await Task.findOne({
        where: { id: req.params.id, user_id: req.userId },
      });
      if (!task) throw new AppError("Task not found", 404);
      res.json({ success: true, data: { task } });
    } catch (error) {
      next(error);
    }
  },
);

// ─── PUT /api/tasks/:id ─────────────────────────────────
router.put(
  "/:id",
  authenticate,
  uuidParam(),
  validate,
  async (req, res, next) => {
    try {
      const task = await Task.findOne({
        where: { id: req.params.id, user_id: req.userId },
      });
      if (!task) throw new AppError("Task not found", 404);

      const wasComplete = task.status === "done";
      await task.update(req.body);

      // If task just completed, award XP
      if (!wasComplete && task.status === "done") {
        task.completed_at = new Date();
        await task.save();

        const user = await User.findByPk(req.userId);
        const xpResult = await user.addXP(task.xp_reward);

        await AnalyticsEvent.create({
          user_id: req.userId,
          event_type: "task_completed",
          category: "tasks",
          value: task.xp_reward,
          event_data: { task_id: task.id, xp_earned: task.xp_reward },
        });

        return res.json({
          success: true,
          data: {
            task,
            xp: xpResult,
            message: `+${task.xp_reward} XP earned!`,
          },
        });
      }

      res.json({ success: true, data: { task } });
    } catch (error) {
      next(error);
    }
  },
);

// ─── DELETE /api/tasks/:id ──────────────────────────────
router.delete(
  "/:id",
  authenticate,
  uuidParam(),
  validate,
  async (req, res, next) => {
    try {
      const task = await Task.findOne({
        where: { id: req.params.id, user_id: req.userId },
      });
      if (!task) throw new AppError("Task not found", 404);

      await task.destroy();
      res.json({ success: true, message: "Task deleted" });
    } catch (error) {
      next(error);
    }
  },
);

// ─── GET /api/tasks/stats/summary ───────────────────────
router.get("/stats/summary", authenticate, async (req, res, next) => {
  try {
    const userId = req.userId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [total, completed, overdue, todayTasks] = await Promise.all([
      Task.count({
        where: { user_id: userId, status: { [Op.ne]: "archived" } },
      }),
      Task.count({ where: { user_id: userId, status: "done" } }),
      Task.count({
        where: {
          user_id: userId,
          status: { [Op.notIn]: ["done", "archived"] },
          due_date: { [Op.lt]: today },
        },
      }),
      Task.count({
        where: {
          user_id: userId,
          created_at: { [Op.gte]: today },
        },
      }),
    ]);

    res.json({
      success: true,
      data: {
        total,
        completed,
        overdue,
        todayTasks,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
