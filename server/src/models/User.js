const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const User = sequelize.define(
    "users",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      username: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        validate: { len: [3, 50] },
      },
      password_hash: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      display_name: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      avatar_url: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      bio: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      role: {
        type: DataTypes.ENUM("user", "pro", "admin"),
        defaultValue: "user",
      },
      // Gamification
      xp: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        validate: { min: 0 },
      },
      level: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
        validate: { min: 1 },
      },
      streak_days: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      longest_streak: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      // Preferences
      theme: {
        type: DataTypes.ENUM("dark", "light", "auto"),
        defaultValue: "dark",
      },
      timezone: {
        type: DataTypes.STRING(50),
        defaultValue: "UTC",
      },
      notification_prefs: {
        type: DataTypes.TEXT,
        defaultValue: '{"email":true,"push":true,"burnout_alerts":true}',
        get() {
          const val = this.getDataValue("notification_prefs");
          return val ? JSON.parse(val) : {};
        },
        set(val) {
          this.setDataValue("notification_prefs", JSON.stringify(val));
        },
      },
      // Career
      career_goal: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      experience_level: {
        type: DataTypes.ENUM("beginner", "intermediate", "advanced", "expert"),
        defaultValue: "beginner",
      },
      // AI Metadata
      productivity_score: {
        type: DataTypes.FLOAT,
        defaultValue: 50.0,
      },
      burnout_risk: {
        type: DataTypes.FLOAT,
        defaultValue: 0.0,
      },
      focus_hours_today: {
        type: DataTypes.FLOAT,
        defaultValue: 0.0,
      },
      last_active_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      is_anonymous: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      indexes: [
        { fields: ["email"], unique: true },
        { fields: ["username"], unique: true },
        { fields: ["xp"] },
        { fields: ["level"] },
        { fields: ["productivity_score"] },
      ],
    },
  );

  // Instance method to get safe profile (no password)
  User.prototype.toSafeJSON = function () {
    const values = { ...this.get() };
    delete values.password_hash;
    return values;
  };

  // Calculate XP needed for next level (exponential curve)
  User.prototype.xpForNextLevel = function () {
    return Math.floor(100 * Math.pow(1.5, this.level - 1));
  };

  User.prototype.addXP = async function (amount) {
    this.xp += amount;
    let xpNeeded = this.xpForNextLevel();
    while (this.xp >= xpNeeded) {
      this.xp -= xpNeeded;
      this.level += 1;
      xpNeeded = this.xpForNextLevel();
    }
    await this.save();
    return { xp: this.xp, level: this.level, xpForNext: this.xpForNextLevel() };
  };

  return User;
};
