require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env"),
});
const { sequelize } = require("../src/models");

const init = async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ Database connection established");

    await sequelize.sync({ force: true });
    console.log("✅ All tables created");

    console.log(
      "🎉 Database initialized! Run `npm run db:seed` to add initial data.",
    );
    process.exit(0);
  } catch (error) {
    console.error("❌ Database initialization failed:", error);
    process.exit(1);
  }
};

init();
