const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define(
    "collab_rooms",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      creator_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING(200),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      topic: {
        type: DataTypes.STRING(200),
        allowNull: true,
      },
      is_anonymous: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      max_members: {
        type: DataTypes.INTEGER,
        defaultValue: 10,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      indexes: [{ fields: ["creator_id"] }, { fields: ["is_active"] }],
    },
  );
};
