const { Op } = require("sequelize");
const {
  DailySnapshot,
  Task,
  HabitLog,
  AnalyticsEvent,
  User,
} = require("../models");

/**
 * AI Burnout Detection Engine
 *
 * Multi-signal analysis:
 * - Work intensity (tasks/day trend)
 * - Declining habit completion rates
 * - Reduced productivity scores over time
 * - Excessive consecutive work days without breaks
 * - Late-night activity patterns
 * - Mood deterioration (from habit logs)
 * - Task overdue accumulation
 */
class BurnoutDetector {
  static WINDOW_DAYS =
    parseInt(process.env.BURNOUT_DETECTION_WINDOW_DAYS) || 14;

  static SIGNAL_WEIGHTS = {
    overwork: 0.2,
    declining_habits: 0.2,
    productivity_drop: 0.15,
    no_rest: 0.15,
    late_activity: 0.1,
    mood_decline: 0.1,
    overdue_pile: 0.1,
  };

  static async analyze(userId) {
    const since = new Date();
    since.setDate(since.getDate() - this.WINDOW_DAYS);

    const [snapshots, habitLogs, events, overdueTasks, user] =
      await Promise.all([
        DailySnapshot.findAll({
          where: { user_id: userId, date: { [Op.gte]: since } },
          order: [["date", "ASC"]],
        }),
        HabitLog.findAll({
          where: { user_id: userId, completed_at: { [Op.gte]: since } },
          order: [["completed_at", "ASC"]],
        }),
        AnalyticsEvent.findAll({
          where: { user_id: userId, timestamp: { [Op.gte]: since } },
        }),
        Task.count({
          where: {
            user_id: userId,
            status: { [Op.notIn]: ["done", "archived"] },
            due_date: { [Op.lt]: new Date() },
          },
        }),
        User.findByPk(userId),
      ]);

    const signals = {};

    // 1. Overwork signal: too many tasks completed per day
    const avgTasksPerDay =
      snapshots.length > 0
        ? snapshots.reduce((sum, s) => sum + s.tasks_completed, 0) /
          snapshots.length
        : 0;
    signals.overwork = Math.min(1, avgTasksPerDay / 15); // 15+ tasks/day = max signal

    // 2. Declining habit completion
    if (snapshots.length >= 7) {
      const firstHalf = snapshots.slice(0, Math.floor(snapshots.length / 2));
      const secondHalf = snapshots.slice(Math.floor(snapshots.length / 2));

      const firstRate =
        firstHalf.reduce(
          (sum, s) =>
            sum +
            (s.habits_total > 0 ? s.habits_completed / s.habits_total : 0),
          0,
        ) / firstHalf.length;
      const secondRate =
        secondHalf.reduce(
          (sum, s) =>
            sum +
            (s.habits_total > 0 ? s.habits_completed / s.habits_total : 0),
          0,
        ) / secondHalf.length;

      signals.declining_habits =
        firstRate > 0 ? Math.max(0, (firstRate - secondRate) / firstRate) : 0;
    } else {
      signals.declining_habits = 0;
    }

    // 3. Productivity drop
    if (snapshots.length >= 7) {
      const firstHalf = snapshots.slice(0, Math.floor(snapshots.length / 2));
      const secondHalf = snapshots.slice(Math.floor(snapshots.length / 2));

      const firstProd =
        firstHalf.reduce((sum, s) => sum + s.productivity_score, 0) /
        firstHalf.length;
      const secondProd =
        secondHalf.reduce((sum, s) => sum + s.productivity_score, 0) /
        secondHalf.length;

      signals.productivity_drop =
        firstProd > 0 ? Math.max(0, (firstProd - secondProd) / firstProd) : 0;
    } else {
      signals.productivity_drop = 0;
    }

    // 4. No rest days
    const activeDays = new Set(
      snapshots
        .filter((s) => s.tasks_completed > 0 || s.habits_completed > 0)
        .map((s) => s.date),
    );
    const consecutiveWorkDays = this.longestConsecutiveRun(
      [...activeDays].sort(),
    );
    signals.no_rest = Math.min(1, consecutiveWorkDays / 14);

    // 5. Late night activity (events after 11 PM)
    const lateEvents = events.filter((e) => {
      const hour = new Date(e.timestamp).getHours();
      return hour >= 23 || hour <= 4;
    });
    signals.late_activity = Math.min(
      1,
      lateEvents.length / (events.length * 0.3 || 1),
    );

    // 6. Mood decline
    const moodLogs = habitLogs.filter((l) => l.mood);
    if (moodLogs.length >= 5) {
      const moodMap = { great: 5, good: 4, neutral: 3, bad: 2, terrible: 1 };
      const moodValues = moodLogs.map((l) => moodMap[l.mood] || 3);
      const firstHalf = moodValues.slice(0, Math.floor(moodValues.length / 2));
      const secondHalf = moodValues.slice(Math.floor(moodValues.length / 2));
      const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
      const secondAvg =
        secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
      signals.mood_decline =
        firstAvg > 0 ? Math.max(0, (firstAvg - secondAvg) / firstAvg) : 0;
    } else {
      signals.mood_decline = 0;
    }

    // 7. Overdue pile-up
    signals.overdue_pile = Math.min(1, overdueTasks / 10);

    // Calculate weighted risk score
    let risk = 0;
    for (const [signal, weight] of Object.entries(this.SIGNAL_WEIGHTS)) {
      risk += (signals[signal] || 0) * weight;
    }
    risk = Math.round(risk * 100) / 100;

    // Update user's burnout risk
    if (user) {
      user.burnout_risk = risk;
      await user.save({ silent: true });
    }

    return {
      risk,
      level: risk > 0.7 ? "high" : risk > 0.4 ? "moderate" : "low",
      signals,
      recommendation: this.getRecommendation(risk, signals),
      suggestions: this.getSuggestions(signals),
    };
  }

  static longestConsecutiveRun(dates) {
    if (dates.length === 0) return 0;
    let max = 1,
      current = 1;
    for (let i = 1; i < dates.length; i++) {
      const prev = new Date(dates[i - 1]);
      const curr = new Date(dates[i]);
      const diff = (curr - prev) / (1000 * 60 * 60 * 24);
      if (diff === 1) {
        current++;
        max = Math.max(max, current);
      } else {
        current = 1;
      }
    }
    return max;
  }

  static getRecommendation(risk, signals) {
    if (risk > 0.7) {
      return "HIGH RISK: You are showing strong signs of burnout. Take a break today. Consider reducing your workload by 30-50% this week.";
    }
    if (risk > 0.4) {
      return "MODERATE RISK: Early burnout signals detected. Plan rest days and reduce task intensity. Focus on your most important 3 tasks.";
    }
    return "LOW RISK: You're managing your energy well. Keep maintaining work-life balance.";
  }

  static getSuggestions(signals) {
    const suggestions = [];
    if (signals.overwork > 0.5)
      suggestions.push("Reduce daily task count. Quality over quantity.");
    if (signals.no_rest > 0.5)
      suggestions.push("Schedule at least 1-2 rest days per week.");
    if (signals.late_activity > 0.5)
      suggestions.push("Avoid working past 11 PM. Set a digital curfew.");
    if (signals.mood_decline > 0.3)
      suggestions.push(
        "Your mood is declining. Consider mindfulness or social activities.",
      );
    if (signals.overdue_pile > 0.5)
      suggestions.push(
        "Clear overdue tasks: complete, reschedule, or remove them.",
      );
    if (signals.declining_habits > 0.3)
      suggestions.push(
        "Re-evaluate your habits. Reduce to the most impactful ones.",
      );
    return suggestions;
  }
}

module.exports = BurnoutDetector;
