const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define(
    "daily_snapshots",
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
      date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      tasks_completed: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      tasks_created: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      habits_completed: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      habits_total: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      focus_minutes: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      xp_earned: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      productivity_score: {
        type: DataTypes.FLOAT,
        defaultValue: 0,
      },
      burnout_risk: {
        type: DataTypes.FLOAT,
        defaultValue: 0,
      },
      mood_avg: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      energy_avg: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      skills_practiced: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      learning_minutes: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
    },
    {
      indexes: [
        { fields: ["user_id", "date"], unique: true },
        { fields: ["date"] },
      ],
    },
  );
};
