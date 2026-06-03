'use strict';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class OfficeLocation extends Model {
    static associate(models) {
      OfficeLocation.hasMany(models.ShipmentRoute, {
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
      building: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      floor: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      room: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      department: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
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
