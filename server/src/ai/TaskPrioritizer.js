const { Op } = require("sequelize");
const { Task, User } = require("../models");

/**
 * AI Task Prioritization Engine
 *
 * Uses a weighted scoring algorithm considering:
 * - Deadline proximity (urgency)
 * - User-set priority
 * - Task age (staleness)
 * - Energy level alignment with time of day
 * - Estimated effort vs available time
 * - Category patterns from historical data
 */
class TaskPrioritizer {
  static WEIGHTS = {
    deadline: 0.3,
    priority: 0.25,
    staleness: 0.15,
    energy_match: 0.15,
    effort_fit: 0.15,
  };

  static PRIORITY_SCORES = {
    critical: 100,
    high: 80,
    medium: 50,
    low: 25,
    none: 10,
  };

  static async prioritize(userId) {
    const tasks = await Task.findAll({
      where: {
        user_id: userId,
        status: { [Op.notIn]: ["done", "archived"] },
      },
    });

    if (tasks.length === 0) {
      return { prioritized: [], message: "No active tasks to prioritize" };
    }

    const now = new Date();
    const hour = now.getHours();

    // Determine current energy context
    const energyContext = this.getEnergyContext(hour);

    const scored = tasks.map((task) => {
      const scores = {};

      // 1. Deadline urgency (closer = higher)
      if (task.due_date) {
        const hoursUntilDue =
          (new Date(task.due_date) - now) / (1000 * 60 * 60);
        if (hoursUntilDue < 0) {
          scores.deadline = 100; // Overdue
        } else if (hoursUntilDue < 24) {
          scores.deadline = 90;
        } else if (hoursUntilDue < 72) {
          scores.deadline = 70;
        } else if (hoursUntilDue < 168) {
          scores.deadline = 50;
        } else {
          scores.deadline = Math.max(10, 50 - (hoursUntilDue / 168) * 30);
        }
      } else {
        scores.deadline = 30; // No deadline = moderate urgency
      }

      // 2. User priority
      scores.priority = this.PRIORITY_SCORES[task.priority] || 50;

      // 3. Staleness (how old the task is)
      const daysOld = (now - new Date(task.created_at)) / (1000 * 60 * 60 * 24);
      scores.staleness = Math.min(100, daysOld * 5);

      // 4. Energy match
      if (task.energy_level === energyContext) {
        scores.energy_match = 100;
      } else if (task.energy_level === "medium" || energyContext === "medium") {
        scores.energy_match = 60;
      } else {
        scores.energy_match = 30;
      }

      // 5. Effort fit (shorter tasks get slight boost if many pending)
      const estimatedMins = task.estimated_minutes || 30;
      if (estimatedMins <= 15) {
        scores.effort_fit = 80; // Quick wins
      } else if (estimatedMins <= 60) {
        scores.effort_fit = 60;
      } else {
        scores.effort_fit = 40;
      }

      // Calculate weighted final score
      const finalScore =
        scores.deadline * this.WEIGHTS.deadline +
        scores.priority * this.WEIGHTS.priority +
        scores.staleness * this.WEIGHTS.staleness +
        scores.energy_match * this.WEIGHTS.energy_match +
        scores.effort_fit * this.WEIGHTS.effort_fit;

      return {
        task_id: task.id,
        title: task.title,
        status: task.status,
        priority: task.priority,
        due_date: task.due_date,
        ai_priority_score: Math.round(finalScore * 100) / 100,
        score_breakdown: scores,
        recommendation: this.getRecommendation(finalScore, scores, task),
      };
    });

    // Sort by score descending
    scored.sort((a, b) => b.ai_priority_score - a.ai_priority_score);

    // Update AI scores in database
    await Promise.all(
      scored.map((s) =>
        Task.update(
          { ai_priority_score: s.ai_priority_score },
          { where: { id: s.task_id } },
        ),
      ),
    );

    return {
      prioritized: scored,
      context: {
        energy_level: energyContext,
        total_tasks: scored.length,
        high_priority: scored.filter((s) => s.ai_priority_score > 70).length,
      },
    };
  }

  static getEnergyContext(hour) {
    if (hour >= 9 && hour <= 11) return "high";
    if (hour >= 14 && hour <= 16) return "medium";
    if (hour >= 20 || hour <= 6) return "low";
    return "medium";
  }

  static getRecommendation(score, breakdown, task) {
    if (score > 80) return "Do this NOW — high urgency and impact.";
    if (score > 60) return "Tackle this soon — it's important.";
    if (breakdown.deadline > 80)
      return "Approaching deadline — schedule time today.";
    if (breakdown.staleness > 70)
      return "This task has been waiting — consider if it's still relevant.";
    if (breakdown.energy_match > 80)
      return "Good match for your current energy level.";
    return "Low priority — handle when you have free time.";
  }
}

module.exports = TaskPrioritizer;
