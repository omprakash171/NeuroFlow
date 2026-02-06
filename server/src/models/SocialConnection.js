const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define(
    "social_connections",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      requester_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      receiver_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM("pending", "accepted", "blocked"),
        defaultValue: "pending",
      },
      connection_type: {
        type: DataTypes.ENUM("peer", "mentor", "mentee", "collaborator"),
        defaultValue: "peer",
      },
      // Skill match score between the two users (0-100)
      match_score: {
        type: DataTypes.FLOAT,
        defaultValue: 0,
      },
    },
    {
      indexes: [
        { fields: ["requester_id", "receiver_id"], unique: true },
        { fields: ["status"] },
      ],
    },
  );
};
