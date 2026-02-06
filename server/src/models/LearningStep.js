const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define(
    "learning_steps",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      path_id: {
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
      resource_url: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      resource_type: {
        type: DataTypes.ENUM(
          "article",
          "video",
          "course",
          "project",
          "exercise",
          "book",
          "other",
        ),
        defaultValue: "article",
      },
      order_index: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      estimated_hours: {
        type: DataTypes.FLOAT,
        defaultValue: 1,
      },
      is_completed: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      completed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      xp_reward: {
        type: DataTypes.INTEGER,
        defaultValue: 25,
      },
    },
    {
      indexes: [{ fields: ["path_id"] }, { fields: ["order_index"] }],
    },
  );
};
