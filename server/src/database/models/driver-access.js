import { DataTypes, Model } from 'sequelize';

import { DRIVER_ACCESS } from '#shared/constants/enum.constants';

export default class DriverAccess extends Model {
  static associate(models) {
    DriverAccess.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user',
    });
  }
}

export const initDriverAccess = (sequelize) => {
  DriverAccess.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },

      user_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },

      access_key: {
        type: DataTypes.ENUM(...Object.values(DRIVER_ACCESS)),
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'DriverAccess',
      tableName: 'driver_access',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return DriverAccess;
};
