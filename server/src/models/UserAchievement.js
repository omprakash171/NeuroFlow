const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define(
    "user_achievements",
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
      achievement_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      unlocked_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      progress: {
        type: DataTypes.FLOAT,
        defaultValue: 0,
        validate: { min: 0, max: 100 },
      },
      is_claimed: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      indexes: [{ fields: ["user_id", "achievement_id"], unique: true }],
    },
  );
};
