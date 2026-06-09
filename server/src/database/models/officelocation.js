'use strict';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class OfficeLocation extends Model {
    static associate(models) {
      OfficeLocation.hasMany(models.Route, {
        foreignKey: 'office_location_id',
        as: 'routes',
      });
      OfficeLocation.hasMany(models.User, {
        foreignKey: 'default_location_id',
        as: 'defaultUsers',
      });
    }
  }

  OfficeLocation.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
      },
      address: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: 'OfficeLocation',
      tableName: 'office_locations',
      timestamps: true,
      underscored: true,
    }
  );

  return OfficeLocation;
};
