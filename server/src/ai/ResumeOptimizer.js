const {
  User,
  UserSkill,
  Skill,
  Task,
  Habit,
  LearningPath,
} = require("../models");
const { Op } = require("sequelize");

/**
 * AI Resume Optimizer
 *
 * Generates a data-driven resume summary based on:
 * - Verified skills and proficiency
 * - Completed tasks and project history
 * - Learning achievements
 * - Productivity metrics
 * - Growth trajectory
 */
class ResumeOptimizer {
  static async optimize(userId) {
    const [user, userSkills, completedTasks, habits, paths] = await Promise.all(
      [
        User.findByPk(userId),
        UserSkill.findAll({
          where: { user_id: userId },
          include: [{ model: Skill, as: "skill" }],
          order: [["proficiency", "DESC"]],
        }),
        Task.count({ where: { user_id: userId, status: "done" } }),
        Habit.findAll({ where: { user_id: userId, is_active: true } }),
        LearningPath.findAll({
          where: { user_id: userId, status: "completed" },
        }),
      ],
    );

    // Categorize skills
    const topSkills = userSkills.filter((us) => us.proficiency >= 70);
    const growingSkills = userSkills.filter(
      (us) => us.proficiency >= 30 && us.proficiency < 70,
    );
    const learningSkills = userSkills.filter((us) => us.proficiency < 30);

    // Build skill category groups
    const skillsByCategory = {};
    userSkills.forEach((us) => {
      const cat = us.skill?.category || "other";
      if (!skillsByCategory[cat]) skillsByCategory[cat] = [];
      skillsByCategory[cat].push({
        name: us.skill?.name,
        proficiency: us.proficiency,
        hours: us.hours_practiced,
      });
    });

    // Calculate total practice hours
    const totalHours = userSkills.reduce(
      (sum, us) => sum + us.hours_practiced,
      0,
    );

    // Build professional summary
    const summary = this.generateSummary(
      user,
      topSkills,
      completedTasks,
      paths,
      totalHours,
    );

    // Build sections
    const resume = {
      header: {
        name: user.display_name || user.username,
        title: user.career_goal || "Software Developer",
        level: `Level ${user.level} NeuroFlow User`,
        bio: user.bio,
      },
      summary,
      skills: {
        expert: topSkills.map((s) => ({
          name: s.skill?.name,
          proficiency: s.proficiency,
          hours: Math.round(s.hours_practiced),
          projects: s.projects_completed,
        })),
        proficient: growingSkills.map((s) => ({
          name: s.skill?.name,
          proficiency: s.proficiency,
        })),
        learning: learningSkills.map((s) => ({
          name: s.skill?.name,
          proficiency: s.proficiency,
        })),
      },
      metrics: {
        tasksCompleted: completedTasks,
        totalPracticeHours: Math.round(totalHours),
        pathsCompleted: paths.length,
        activeHabits: habits.length,
        longestStreak: user.longest_streak,
        productivityScore: user.productivity_score,
        level: user.level,
        totalXP: user.xp,
      },
      skillsByCategory,
      completedPaths: paths.map((p) => ({
        title: p.title,
        targetRole: p.target_role,
        difficulty: p.difficulty,
      })),
      recommendations: this.getRecommendations(
        user,
        topSkills,
        growingSkills,
        completedTasks,
      ),
    };

    return { resume };
  }

  static generateSummary(user, topSkills, completedTasks, paths, totalHours) {
    const topSkillNames = topSkills
      .slice(0, 5)
      .map((s) => s.skill?.name)
      .filter(Boolean);
    const role = user.career_goal || "developer";

    let summary = `Dedicated ${role} with demonstrated expertise in ${topSkillNames.join(", ") || "multiple technologies"}. `;
    summary += `Completed ${completedTasks} tasks and ${paths.length} learning paths with ${Math.round(totalHours)} hours of verified practice. `;
    summary += `Level ${user.level} on NeuroFlow with a ${user.longest_streak}-day productivity streak. `;

    if (user.productivity_score > 70) {
      summary +=
        "Consistently maintains high productivity scores and growth trajectory.";
    } else {
      summary +=
        "Actively growing skills and building a strong professional foundation.";
    }

    return summary;
  }

  static getRecommendations(user, topSkills, growingSkills, completedTasks) {
    const recs = [];

    if (topSkills.length < 3) {
      recs.push(
        "Focus on deepening 2-3 core skills to expert level (70%+ proficiency).",
      );
    }
    if (completedTasks < 50) {
      recs.push(
        "Complete more tracked tasks to strengthen your portfolio metrics.",
      );
    }
    if (growingSkills.length > 0) {
      recs.push(
        `Continue progressing in: ${growingSkills
          .slice(0, 3)
          .map((s) => s.skill?.name)
          .join(", ")}`,
      );
    }
    if (!user.career_goal) {
      recs.push(
        "Set a career goal to get personalized learning path recommendations.",
      );
    }

    return recs;
  }
}

module.exports = ResumeOptimizer;
