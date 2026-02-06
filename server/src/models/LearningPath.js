const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define(
    "learning_paths",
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
      target_role: {
        type: DataTypes.STRING(200),
        allowNull: true,
      },
      estimated_weeks: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      progress: {
        type: DataTypes.FLOAT,
        defaultValue: 0,
        validate: { min: 0, max: 100 },
      },
      status: {
        type: DataTypes.ENUM("active", "paused", "completed", "abandoned"),
        defaultValue: "active",
      },
      ai_generated: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      xp_reward: {
        type: DataTypes.INTEGER,
        defaultValue: 500,
      },
      difficulty: {
        type: DataTypes.ENUM("beginner", "intermediate", "advanced", "expert"),
        defaultValue: "intermediate",
      },
    },
    {
      indexes: [{ fields: ["user_id"] }, { fields: ["status"] }],
    },
  );
};
