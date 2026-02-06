const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define(
    "skills",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },
      category: {
        type: DataTypes.ENUM(
          "frontend",
          "backend",
          "devops",
          "data",
          "design",
          "management",
          "soft_skills",
          "other",
        ),
        defaultValue: "other",
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      icon: {
        type: DataTypes.STRING(50),
        defaultValue: "code",
      },
      color: {
        type: DataTypes.STRING(7),
        defaultValue: "#00B894",
      },
      demand_score: {
        type: DataTypes.FLOAT,
        defaultValue: 50.0,
        comment: "Market demand score 0-100",
      },
      difficulty: {
        type: DataTypes.ENUM("beginner", "intermediate", "advanced", "expert"),
        defaultValue: "intermediate",
      },
      // Related skills (JSON array of skill IDs)
      related_skills: {
        type: DataTypes.TEXT,
        defaultValue: "[]",
        get() {
          const val = this.getDataValue("related_skills");
          return val ? JSON.parse(val) : [];
        },
        set(val) {
          this.setDataValue("related_skills", JSON.stringify(val));
        },
      },
    },
    {
      indexes: [
        { fields: ["name"], unique: true },
        { fields: ["category"] },
        { fields: ["demand_score"] },
      ],
    },
  );
};
