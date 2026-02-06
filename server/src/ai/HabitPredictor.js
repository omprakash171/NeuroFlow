const { Op } = require("sequelize");
const { Habit, HabitLog } = require("../models");

/**
 * AI Habit Prediction Engine
 *
 * Predicts likelihood of habit completion today using:
 * - Historical completion rate
 * - Day-of-week patterns
 * - Current streak momentum
 * - Recent consistency (last 7 days)
 * - Time-of-day patterns
 */
class HabitPredictor {
  static LOOKBACK_DAYS =
    parseInt(process.env.HABIT_PREDICTION_LOOKBACK_DAYS) || 30;

  static async predict(userId) {
    const habits = await Habit.findAll({
      where: { user_id: userId, is_active: true },
      include: [
        {
          model: HabitLog,
          as: "logs",
          where: {
            completed_at: {
              [Op.gte]: new Date(
                Date.now() - this.LOOKBACK_DAYS * 24 * 60 * 60 * 1000,
              ),
            },
          },
          required: false,
          order: [["completed_at", "DESC"]],
        },
      ],
    });

    const today = new Date();
    const dayOfWeek = today.getDay();

    const predictions = habits.map((habit) => {
      const logs = habit.logs || [];
      const factors = {};

      // 1. Overall completion rate
      const totalDays = Math.min(
        this.LOOKBACK_DAYS,
        Math.ceil((today - new Date(habit.created_at)) / (1000 * 60 * 60 * 24)),
      );
      factors.completion_rate =
        totalDays > 0 ? Math.min(1, logs.length / totalDays) : 0.5;

      // 2. Day-of-week pattern
      const dayLogs = logs.filter(
        (l) => new Date(l.completed_at).getDay() === dayOfWeek,
      );
      const weeksInPeriod = Math.max(1, Math.floor(this.LOOKBACK_DAYS / 7));
      factors.day_pattern = Math.min(1, dayLogs.length / weeksInPeriod);

      // 3. Streak momentum
      const streakFactor = Math.min(1, habit.current_streak / 21); // 21-day habit forming
      factors.streak_momentum = streakFactor;

      // 4. Recent consistency (last 7 days)
      const recentLogs = logs.filter(
        (l) =>
          new Date(l.completed_at) >=
          new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      );
      factors.recent_consistency = Math.min(1, recentLogs.length / 7);

      // 5. Time since last completion
      if (logs.length > 0) {
        const hoursSinceLast =
          (today - new Date(logs[0].completed_at)) / (1000 * 60 * 60);
        factors.recency = Math.max(0, 1 - hoursSinceLast / 48); // Decays over 48 hours
      } else {
        factors.recency = 0.3;
      }

      // Weighted probability
      const probability =
        factors.completion_rate * 0.25 +
        factors.day_pattern * 0.2 +
        factors.streak_momentum * 0.2 +
        factors.recent_consistency * 0.25 +
        factors.recency * 0.1;

      return {
        habit_id: habit.id,
        habit_name: habit.name,
        category: habit.category,
        current_streak: habit.current_streak,
        probability: Math.round(probability * 100) / 100,
        confidence:
          logs.length >= 14 ? "high" : logs.length >= 7 ? "medium" : "low",
        factors,
        suggestion: this.getSuggestion(probability, factors, habit),
      };
    });

    // Update AI predictions in DB
    await Promise.all(
      predictions.map((p) =>
        Habit.update(
          { ai_completion_probability: p.probability },
          { where: { id: p.habit_id } },
        ),
      ),
    );

    return {
      predictions: predictions.sort((a, b) => a.probability - b.probability),
      summary: {
        total: predictions.length,
        likely: predictions.filter((p) => p.probability > 0.7).length,
        at_risk: predictions.filter((p) => p.probability < 0.4).length,
      },
    };
  }

  static getSuggestion(probability, factors, habit) {
    if (probability > 0.8)
      return `You're very likely to complete "${habit.name}" today. Great momentum!`;
    if (probability > 0.6)
      return `Good chance you'll keep the streak going. Stay focused!`;
    if (factors.recent_consistency < 0.3)
      return `"${habit.name}" needs attention — you've been inconsistent recently.`;
    if (factors.day_pattern < 0.3)
      return `${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date().getDay()]}s tend to be hard for this habit. Set a reminder.`;
    return `Consider scheduling "${habit.name}" for a specific time today to stay on track.`;
  }
}

module.exports = HabitPredictor;
