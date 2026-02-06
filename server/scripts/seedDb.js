require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env"),
});
const { sequelize, Achievement, Skill } = require("../src/models");

const achievements = [
  // Task achievements
  {
    key: "first_task",
    name: "First Step",
    description: "Complete your first task",
    icon: "🎯",
    category: "tasks",
    tier: "bronze",
    xp_reward: 25,
    requirement_type: "tasks_completed",
    requirement_value: 1,
  },
  {
    key: "task_10",
    name: "Getting Started",
    description: "Complete 10 tasks",
    icon: "⚡",
    category: "tasks",
    tier: "bronze",
    xp_reward: 50,
    requirement_type: "tasks_completed",
    requirement_value: 10,
  },
  {
    key: "task_50",
    name: "Taskmaster",
    description: "Complete 50 tasks",
    icon: "🏅",
    category: "tasks",
    tier: "silver",
    xp_reward: 100,
    requirement_type: "tasks_completed",
    requirement_value: 50,
  },
  {
    key: "task_100",
    name: "Centurion",
    description: "Complete 100 tasks",
    icon: "💎",
    category: "tasks",
    tier: "gold",
    xp_reward: 250,
    requirement_type: "tasks_completed",
    requirement_value: 100,
  },
  {
    key: "task_500",
    name: "Task Legend",
    description: "Complete 500 tasks",
    icon: "👑",
    category: "tasks",
    tier: "diamond",
    xp_reward: 1000,
    requirement_type: "tasks_completed",
    requirement_value: 500,
  },

  // Streak achievements
  {
    key: "streak_3",
    name: "Warming Up",
    description: "3-day streak",
    icon: "🔥",
    category: "streaks",
    tier: "bronze",
    xp_reward: 30,
    requirement_type: "streak_days",
    requirement_value: 3,
  },
  {
    key: "streak_7",
    name: "On Fire",
    description: "7-day streak",
    icon: "🔥",
    category: "streaks",
    tier: "silver",
    xp_reward: 75,
    requirement_type: "streak_days",
    requirement_value: 7,
  },
  {
    key: "streak_30",
    name: "Unstoppable",
    description: "30-day streak",
    icon: "🔥",
    category: "streaks",
    tier: "gold",
    xp_reward: 300,
    requirement_type: "streak_days",
    requirement_value: 30,
  },
  {
    key: "streak_100",
    name: "Legendary Streak",
    description: "100-day streak",
    icon: "🌟",
    category: "streaks",
    tier: "diamond",
    xp_reward: 1000,
    requirement_type: "streak_days",
    requirement_value: 100,
  },

  // Habit achievements
  {
    key: "habit_first",
    name: "Habit Builder",
    description: "Create your first habit",
    icon: "🌱",
    category: "habits",
    tier: "bronze",
    xp_reward: 20,
    requirement_type: "habits_created",
    requirement_value: 1,
  },
  {
    key: "habit_100_logs",
    name: "Consistency King",
    description: "Log 100 habit completions",
    icon: "📊",
    category: "habits",
    tier: "gold",
    xp_reward: 200,
    requirement_type: "habit_logs",
    requirement_value: 100,
  },

  // Skill achievements
  {
    key: "skill_first",
    name: "Skill Seeker",
    description: "Add your first skill",
    icon: "📚",
    category: "skills",
    tier: "bronze",
    xp_reward: 20,
    requirement_type: "skills_added",
    requirement_value: 1,
  },
  {
    key: "skill_master",
    name: "Skill Master",
    description: "Reach 90% in any skill",
    icon: "🎓",
    category: "skills",
    tier: "platinum",
    xp_reward: 500,
    requirement_type: "skill_mastery",
    requirement_value: 90,
  },
  {
    key: "path_complete",
    name: "Pathfinder",
    description: "Complete a learning path",
    icon: "🗺️",
    category: "skills",
    tier: "gold",
    xp_reward: 300,
    requirement_type: "paths_completed",
    requirement_value: 1,
  },

  // Social achievements
  {
    key: "social_first",
    name: "Networker",
    description: "Make your first connection",
    icon: "🤝",
    category: "social",
    tier: "bronze",
    xp_reward: 25,
    requirement_type: "connections_made",
    requirement_value: 1,
  },
  {
    key: "collab_create",
    name: "Room Creator",
    description: "Create a collaboration room",
    icon: "🏠",
    category: "social",
    tier: "silver",
    xp_reward: 50,
    requirement_type: "rooms_created",
    requirement_value: 1,
  },

  // Milestone achievements
  {
    key: "level_5",
    name: "Rising Star",
    description: "Reach Level 5",
    icon: "⭐",
    category: "milestones",
    tier: "bronze",
    xp_reward: 50,
    requirement_type: "level_reached",
    requirement_value: 5,
  },
  {
    key: "level_10",
    name: "Established",
    description: "Reach Level 10",
    icon: "🌟",
    category: "milestones",
    tier: "silver",
    xp_reward: 150,
    requirement_type: "level_reached",
    requirement_value: 10,
  },
  {
    key: "level_25",
    name: "Veteran",
    description: "Reach Level 25",
    icon: "💫",
    category: "milestones",
    tier: "gold",
    xp_reward: 500,
    requirement_type: "level_reached",
    requirement_value: 25,
  },
  {
    key: "level_50",
    name: "NeuroFlow Elite",
    description: "Reach Level 50",
    icon: "👑",
    category: "milestones",
    tier: "diamond",
    xp_reward: 2000,
    requirement_type: "level_reached",
    requirement_value: 50,
  },

  // Special hidden
  {
    key: "night_owl",
    name: "Night Owl",
    description: "Complete a task after midnight",
    icon: "🦉",
    category: "special",
    tier: "silver",
    xp_reward: 50,
    requirement_type: "special",
    requirement_value: 1,
    is_hidden: true,
  },
  {
    key: "early_bird",
    name: "Early Bird",
    description: "Complete a task before 6 AM",
    icon: "🐦",
    category: "special",
    tier: "silver",
    xp_reward: 50,
    requirement_type: "special",
    requirement_value: 1,
    is_hidden: true,
  },
];

const skills = [
  // Frontend
  {
    name: "HTML",
    category: "frontend",
    icon: "code",
    color: "#E34F26",
    demand_score: 85,
    difficulty: "beginner",
  },
  {
    name: "CSS",
    category: "frontend",
    icon: "palette",
    color: "#1572B6",
    demand_score: 85,
    difficulty: "beginner",
  },
  {
    name: "JavaScript",
    category: "frontend",
    icon: "code",
    color: "#F7DF1E",
    demand_score: 95,
    difficulty: "intermediate",
  },
  {
    name: "TypeScript",
    category: "frontend",
    icon: "code",
    color: "#3178C6",
    demand_score: 92,
    difficulty: "intermediate",
  },
  {
    name: "React",
    category: "frontend",
    icon: "code",
    color: "#61DAFB",
    demand_score: 95,
    difficulty: "intermediate",
  },
  {
    name: "Vue.js",
    category: "frontend",
    icon: "code",
    color: "#4FC08D",
    demand_score: 78,
    difficulty: "intermediate",
  },
  {
    name: "Angular",
    category: "frontend",
    icon: "code",
    color: "#DD0031",
    demand_score: 75,
    difficulty: "advanced",
  },
  {
    name: "Next.js",
    category: "frontend",
    icon: "code",
    color: "#000000",
    demand_score: 88,
    difficulty: "intermediate",
  },

  // Backend
  {
    name: "Node.js",
    category: "backend",
    icon: "server",
    color: "#339933",
    demand_score: 90,
    difficulty: "intermediate",
  },
  {
    name: "Python",
    category: "backend",
    icon: "code",
    color: "#3776AB",
    demand_score: 93,
    difficulty: "beginner",
  },
  {
    name: "Java",
    category: "backend",
    icon: "code",
    color: "#007396",
    demand_score: 85,
    difficulty: "intermediate",
  },
  {
    name: "SQL",
    category: "backend",
    icon: "database",
    color: "#4479A1",
    demand_score: 88,
    difficulty: "beginner",
  },
  {
    name: "REST API",
    category: "backend",
    icon: "api",
    color: "#6C5CE7",
    demand_score: 90,
    difficulty: "intermediate",
  },
  {
    name: "GraphQL",
    category: "backend",
    icon: "api",
    color: "#E535AB",
    demand_score: 72,
    difficulty: "advanced",
  },

  // DevOps
  {
    name: "Docker",
    category: "devops",
    icon: "server",
    color: "#2496ED",
    demand_score: 88,
    difficulty: "intermediate",
  },
  {
    name: "Kubernetes",
    category: "devops",
    icon: "server",
    color: "#326CE5",
    demand_score: 82,
    difficulty: "advanced",
  },
  {
    name: "AWS",
    category: "devops",
    icon: "cloud",
    color: "#FF9900",
    demand_score: 90,
    difficulty: "intermediate",
  },
  {
    name: "CI/CD",
    category: "devops",
    icon: "settings",
    color: "#00B894",
    demand_score: 85,
    difficulty: "intermediate",
  },
  {
    name: "Git",
    category: "devops",
    icon: "git",
    color: "#F05032",
    demand_score: 95,
    difficulty: "beginner",
  },
  {
    name: "Linux",
    category: "devops",
    icon: "terminal",
    color: "#FCC624",
    demand_score: 80,
    difficulty: "intermediate",
  },

  // Data
  {
    name: "Machine Learning",
    category: "data",
    icon: "brain",
    color: "#FF6F61",
    demand_score: 88,
    difficulty: "advanced",
  },
  {
    name: "Data Visualization",
    category: "data",
    icon: "chart",
    color: "#00CEC9",
    demand_score: 75,
    difficulty: "intermediate",
  },
  {
    name: "Statistics",
    category: "data",
    icon: "chart",
    color: "#6C5CE7",
    demand_score: 72,
    difficulty: "intermediate",
  },

  // Design
  {
    name: "UI/UX Design",
    category: "design",
    icon: "design",
    color: "#FD79A8",
    demand_score: 82,
    difficulty: "intermediate",
  },
  {
    name: "Figma",
    category: "design",
    icon: "design",
    color: "#F24E1E",
    demand_score: 78,
    difficulty: "beginner",
  },

  // Soft Skills
  {
    name: "Communication",
    category: "soft_skills",
    icon: "chat",
    color: "#00B894",
    demand_score: 90,
    difficulty: "intermediate",
  },
  {
    name: "Leadership",
    category: "soft_skills",
    icon: "star",
    color: "#FDCB6E",
    demand_score: 85,
    difficulty: "advanced",
  },
  {
    name: "Problem Solving",
    category: "soft_skills",
    icon: "puzzle",
    color: "#E17055",
    demand_score: 92,
    difficulty: "intermediate",
  },
  {
    name: "System Design",
    category: "soft_skills",
    icon: "architecture",
    color: "#0984E3",
    demand_score: 88,
    difficulty: "expert",
  },
];

const seed = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ force: false });

    // Seed achievements
    for (const a of achievements) {
      await Achievement.findOrCreate({
        where: { key: a.key },
        defaults: a,
      });
    }
    console.log(`✅ Seeded ${achievements.length} achievements`);

    // Seed skills
    for (const s of skills) {
      await Skill.findOrCreate({
        where: { name: s.name },
        defaults: s,
      });
    }
    console.log(`✅ Seeded ${skills.length} skills`);

    console.log("🎉 Database seeding complete!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
};

seed();
