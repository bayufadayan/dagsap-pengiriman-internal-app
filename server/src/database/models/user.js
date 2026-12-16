'use strict';
import { Model } from 'sequelize';

import { ROLE } from '#shared/constants/enum.constants';
import { generateCompactId } from '#shared/utils/id-generator';

export default (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.belongsTo(models.Location, {
        foreignKey: 'default_location_id',
        as: 'defaultLocation',
      });

      User.hasMany(models.UserRole, {
        foreignKey: 'user_id',
        as: 'userRoles',
      });

      User.hasMany(models.Shipment, {
        foreignKey: 'created_by_id',
        as: 'createdShipments',
      });

      User.hasMany(models.Shipment, {
        foreignKey: 'sender_id',
        as: 'sentShipments',
      });

      User.hasMany(models.Shipment, {
        foreignKey: 'recipient_id',
        as: 'receivedShipments',
      });

      User.hasMany(models.DriverTrip, {
        foreignKey: 'driver_id',
        as: 'driverTrips',
      });

      User.hasMany(models.DriverTrip, {
        foreignKey: 'kenek_id',
        as: 'kenekTrips',
      });

      User.hasMany(models.BoxShipment, {
        foreignKey: 'added_by_id',
        as: 'addedBoxShipments',
      });

      User.hasMany(models.ShipmentTracking, {
        foreignKey: 'actor_id',
        as: 'shipmentTrackingActions',
      });

      User.hasMany(models.DeliveryProof, {
        foreignKey: 'uploaded_by_id',
        as: 'deliveryProofs',
      });
    }
  }

  User.init(
    {
      id: {
        type: DataTypes.STRING(21),
        defaultValue: generateCompactId,
        primaryKey: true,
        allowNull: false,
      },
      employee_id: {
        type: DataTypes.STRING(50),
        allowNull: true,
        unique: true,
      },
      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING(150),
        allowNull: true,
        unique: true,
      },
      password: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      role: {
        type: DataTypes.ENUM(...Object.values(ROLE)),
        allowNull: false,
        defaultValue: ROLE.USER,
        comment: 'Default role while first-time login',
      },
      navigation_mode: {
        type: DataTypes.ENUM('menu_v2609', 'menu_v2610'),
        allowNull: false,
        defaultValue: 'menu_v2609',
      },
      phone: {
        type: DataTypes.STRING(30),
        allowNull: true,
      },
      position: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      signature_url: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      default_location_id: {
        type: DataTypes.STRING(21),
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
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return User;
};
