'use strict';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.belongsTo(models.Position, {
        foreignKey: 'position_id',
        as: 'position',
      });
      User.belongsTo(models.OfficeLocation, {
        foreignKey: 'default_location_id',
        as: 'defaultLocation',
      });
      User.hasMany(models.Shipment, {
        foreignKey: 'creator_user_id',
        as: 'createdShipments',
      });
      User.hasMany(models.ShipmentRoute, {
        foreignKey: 'recipient_user_id',
        as: 'routes',
      });
      User.hasMany(models.ShipmentAssignment, {
        foreignKey: 'driver_user_id',
        as: 'assignmentsAsDriver',
      });
      User.hasMany(models.ShipmentAssignment, {
        foreignKey: 'assigned_by',
        as: 'assignmentsCreated',
      });
      User.hasMany(models.ShipmentLog, {
        foreignKey: 'actor_user_id',
        as: 'logs',
      });
      User.hasMany(models.ScanLog, {
        foreignKey: 'scanned_by_user_id',
        as: 'scans',
      });
      User.hasMany(models.ItemConditionLog, {
        foreignKey: 'checked_by_user_id',
        as: 'conditionChecks',
      });
    }
  }

  User.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      employee_id: {
        type: DataTypes.STRING(50),
        allowNull: true,
        unique: true,
      },
      fullname: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true,
      },
      password: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      role: {
        type: DataTypes.ENUM('USER', 'DRIVER', 'ADMIN'),
        allowNull: false,
        defaultValue: 'USER',
      },
      phone: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },
      position_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      default_location_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      reset_password_token: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      reset_password_expires: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'User',
      tableName: 'users',
      timestamps: true,
      underscored: true,
    }
  );

  return User;
};
