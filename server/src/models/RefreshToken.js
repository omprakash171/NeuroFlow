const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define(
    "refresh_tokens",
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
      token: {
        type: DataTypes.STRING(500),
        allowNull: false,
        unique: true,
      },
      expires_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      is_revoked: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      device_info: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
    },
    {
      indexes: [
        { fields: ["token"] },
        { fields: ["user_id"] },
        { fields: ["expires_at"] },
      ],
    },
  );
};
