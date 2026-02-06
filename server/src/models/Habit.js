const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define(
    "habits",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING(200),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      category: {
        type: DataTypes.ENUM(
          "health",
          "productivity",
          "learning",
          "social",
          "creative",
          "mindfulness",
          "other",
        ),
        defaultValue: "other",
      },
      frequency: {
        type: DataTypes.ENUM("daily", "weekly", "custom"),
        defaultValue: "daily",
      },
      target_count: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
      },
      current_streak: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      best_streak: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      total_completions: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      xp_per_completion: {
        type: DataTypes.INTEGER,
        defaultValue: 5,
      },
      // AI prediction: probability user will complete this habit today (0-1)
      ai_completion_probability: {
        type: DataTypes.FLOAT,
        defaultValue: 0.5,
      },
      color: {
        type: DataTypes.STRING(7),
        defaultValue: "#6C5CE7",
      },
      icon: {
        type: DataTypes.STRING(50),
        defaultValue: "star",
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      indexes: [{ fields: ["user_id"] }, { fields: ["category"] }],
    },
  );
};
