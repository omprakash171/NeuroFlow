const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define(
    "achievements",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      key: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },
      name: {
        type: DataTypes.STRING(200),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      icon: {
        type: DataTypes.STRING(50),
        defaultValue: "trophy",
      },
      category: {
        type: DataTypes.ENUM(
          "tasks",
          "habits",
          "skills",
          "social",
          "streaks",
          "milestones",
          "special",
        ),
        defaultValue: "milestones",
      },
      tier: {
        type: DataTypes.ENUM("bronze", "silver", "gold", "platinum", "diamond"),
        defaultValue: "bronze",
      },
      xp_reward: {
        type: DataTypes.INTEGER,
        defaultValue: 50,
      },
      requirement_type: {
        type: DataTypes.STRING(50),
        allowNull: false,
        comment: "e.g., tasks_completed, streak_days, skills_learned",
      },
      requirement_value: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      is_hidden: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      rarity: {
        type: DataTypes.FLOAT,
        defaultValue: 100.0,
        comment: "Percentage of users who have this achievement",
      },
    },
    {
      indexes: [
        { fields: ["key"], unique: true },
        { fields: ["category"] },
        { fields: ["tier"] },
      ],
    },
  );
};
