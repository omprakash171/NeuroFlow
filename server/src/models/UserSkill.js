const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define(
    "user_skills",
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
      skill_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      proficiency: {
        type: DataTypes.FLOAT,
        defaultValue: 0,
        validate: { min: 0, max: 100 },
        comment: "Proficiency level 0-100",
      },
      hours_practiced: {
        type: DataTypes.FLOAT,
        defaultValue: 0,
      },
      projects_completed: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      last_practiced_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      is_target: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        comment: "Is this a target skill the user wants to learn",
      },
      xp_earned: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
    },
    {
      indexes: [
        { fields: ["user_id", "skill_id"], unique: true },
        { fields: ["proficiency"] },
      ],
    },
  );
};
