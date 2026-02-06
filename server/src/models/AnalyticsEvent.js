const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define(
    "analytics_events",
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
      event_type: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment:
          "e.g., task_completed, habit_logged, skill_practiced, session_start",
      },
      event_data: {
        type: DataTypes.TEXT,
        defaultValue: "{}",
        get() {
          const val = this.getDataValue("event_data");
          return val ? JSON.parse(val) : {};
        },
        set(val) {
          this.setDataValue("event_data", JSON.stringify(val));
        },
      },
      category: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      value: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      session_id: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      timestamp: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      indexes: [
        { fields: ["user_id"] },
        { fields: ["event_type"] },
        { fields: ["timestamp"] },
        { fields: ["category"] },
      ],
    },
  );
};
