const { Sequelize } = require("sequelize");
const path = require("path");
const fs = require("fs");

// Ensure data directory exists
const dataDir = path.resolve(__dirname, "../../data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const sequelize = new Sequelize({
  dialect: process.env.DB_DIALECT || "sqlite",
  storage: process.env.DB_STORAGE || path.join(dataDir, "neuroflow.db"),
  logging: process.env.NODE_ENV === "development" ? console.log : false,
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  define: {
    timestamps: true,
    underscored: true,
    freezeTableName: true,
  },
});

// ─── Import Models ──────────────────────────────────────
const User = require("./User")(sequelize);
const RefreshToken = require("./RefreshToken")(sequelize);
const Task = require("./Task")(sequelize);
const Habit = require("./Habit")(sequelize);
const HabitLog = require("./HabitLog")(sequelize);
const Skill = require("./Skill")(sequelize);
const UserSkill = require("./UserSkill")(sequelize);
const LearningPath = require("./LearningPath")(sequelize);
const LearningStep = require("./LearningStep")(sequelize);
const Achievement = require("./Achievement")(sequelize);
const UserAchievement = require("./UserAchievement")(sequelize);
const AnalyticsEvent = require("./AnalyticsEvent")(sequelize);
const DailySnapshot = require("./DailySnapshot")(sequelize);
const SocialConnection = require("./SocialConnection")(sequelize);
const CollabRoom = require("./CollabRoom")(sequelize);
const CollabMember = require("./CollabMember")(sequelize);

// ─── Associations ───────────────────────────────────────

// User → Tasks
User.hasMany(Task, { foreignKey: "user_id", as: "tasks" });
Task.belongsTo(User, { foreignKey: "user_id", as: "user" });

// User → Habits
User.hasMany(Habit, { foreignKey: "user_id", as: "habits" });
Habit.belongsTo(User, { foreignKey: "user_id", as: "user" });

// Habit → HabitLogs
Habit.hasMany(HabitLog, { foreignKey: "habit_id", as: "logs" });
HabitLog.belongsTo(Habit, { foreignKey: "habit_id", as: "habit" });
User.hasMany(HabitLog, { foreignKey: "user_id", as: "habitLogs" });
HabitLog.belongsTo(User, { foreignKey: "user_id", as: "user" });

// User → Skills (Many-to-Many through UserSkill)
User.belongsToMany(Skill, {
  through: UserSkill,
  foreignKey: "user_id",
  as: "skills",
});
Skill.belongsToMany(User, {
  through: UserSkill,
  foreignKey: "skill_id",
  as: "users",
});
User.hasMany(UserSkill, { foreignKey: "user_id", as: "userSkills" });
UserSkill.belongsTo(User, { foreignKey: "user_id" });
UserSkill.belongsTo(Skill, { foreignKey: "skill_id", as: "skill" });

// User → LearningPaths
User.hasMany(LearningPath, { foreignKey: "user_id", as: "learningPaths" });
LearningPath.belongsTo(User, { foreignKey: "user_id", as: "user" });

// LearningPath → LearningSteps
LearningPath.hasMany(LearningStep, { foreignKey: "path_id", as: "steps" });
LearningStep.belongsTo(LearningPath, { foreignKey: "path_id", as: "path" });

// Achievements
User.belongsToMany(Achievement, {
  through: UserAchievement,
  foreignKey: "user_id",
  as: "achievements",
});
Achievement.belongsToMany(User, {
  through: UserAchievement,
  foreignKey: "achievement_id",
  as: "users",
});
User.hasMany(UserAchievement, {
  foreignKey: "user_id",
  as: "userAchievements",
});
UserAchievement.belongsTo(User, { foreignKey: "user_id" });
UserAchievement.belongsTo(Achievement, {
  foreignKey: "achievement_id",
  as: "achievement",
});

// User → Analytics
User.hasMany(AnalyticsEvent, { foreignKey: "user_id", as: "analyticsEvents" });
AnalyticsEvent.belongsTo(User, { foreignKey: "user_id", as: "user" });

User.hasMany(DailySnapshot, { foreignKey: "user_id", as: "dailySnapshots" });
DailySnapshot.belongsTo(User, { foreignKey: "user_id", as: "user" });

// User → RefreshTokens
User.hasMany(RefreshToken, { foreignKey: "user_id", as: "refreshTokens" });
RefreshToken.belongsTo(User, { foreignKey: "user_id", as: "user" });

// Social Connections
User.hasMany(SocialConnection, {
  foreignKey: "requester_id",
  as: "sentConnections",
});
User.hasMany(SocialConnection, {
  foreignKey: "receiver_id",
  as: "receivedConnections",
});
SocialConnection.belongsTo(User, {
  foreignKey: "requester_id",
  as: "requester",
});
SocialConnection.belongsTo(User, { foreignKey: "receiver_id", as: "receiver" });

// Collab Rooms
User.hasMany(CollabRoom, { foreignKey: "creator_id", as: "createdRooms" });
CollabRoom.belongsTo(User, { foreignKey: "creator_id", as: "creator" });
CollabRoom.hasMany(CollabMember, { foreignKey: "room_id", as: "members" });
CollabMember.belongsTo(CollabRoom, { foreignKey: "room_id", as: "room" });
User.hasMany(CollabMember, { foreignKey: "user_id", as: "collabMemberships" });
CollabMember.belongsTo(User, { foreignKey: "user_id", as: "user" });

module.exports = {
  sequelize,
  User,
  RefreshToken,
  Task,
  Habit,
  HabitLog,
  Skill,
  UserSkill,
  LearningPath,
  LearningStep,
  Achievement,
  UserAchievement,
  AnalyticsEvent,
  DailySnapshot,
  SocialConnection,
  CollabRoom,
  CollabMember,
};
