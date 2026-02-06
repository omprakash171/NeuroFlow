const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define(
    "habit_logs",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      habit_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      completed_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      value: {
        type: DataTypes.FLOAT,
        defaultValue: 1,
      },
      note: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      mood: {
        type: DataTypes.ENUM("great", "good", "neutral", "bad", "terrible"),
        allowNull: true,
      },
      energy_before: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: { min: 1, max: 10 },
      },
      energy_after: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: { min: 1, max: 10 },
      },
    },
    {
      indexes: [
        { fields: ["habit_id"] },
        { fields: ["user_id"] },
        { fields: ["completed_at"] },
      ],
    },
  );
};
