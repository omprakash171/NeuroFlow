const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define(
    "tasks",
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
      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM(
          "backlog",
          "todo",
          "in_progress",
          "review",
          "done",
          "archived",
        ),
        defaultValue: "todo",
      },
      priority: {
        type: DataTypes.ENUM("critical", "high", "medium", "low", "none"),
        defaultValue: "medium",
      },
      // AI-computed priority score (0-100)
      ai_priority_score: {
        type: DataTypes.FLOAT,
        defaultValue: 50.0,
      },
      category: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      tags: {
        type: DataTypes.TEXT,
        defaultValue: "[]",
        get() {
          const val = this.getDataValue("tags");
          return val ? JSON.parse(val) : [];
        },
        set(val) {
          this.setDataValue("tags", JSON.stringify(val));
        },
      },
      due_date: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      estimated_minutes: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      actual_minutes: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      xp_reward: {
        type: DataTypes.INTEGER,
        defaultValue: 10,
      },
      completed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      // For recurring tasks
      recurrence: {
        type: DataTypes.ENUM("none", "daily", "weekly", "monthly"),
        defaultValue: "none",
      },
      // Energy level this task requires
      energy_level: {
        type: DataTypes.ENUM("low", "medium", "high"),
        defaultValue: "medium",
      },
      // Linked skill
      skill_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
    },
    {
      indexes: [
        { fields: ["user_id"] },
        { fields: ["status"] },
        { fields: ["priority"] },
        { fields: ["due_date"] },
        { fields: ["ai_priority_score"] },
      ],
    },
  );
};
