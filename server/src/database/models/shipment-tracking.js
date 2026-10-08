'use strict';

import { Model } from 'sequelize';

import { SHIPMENT_TRACKING_EVENT } from '#shared/constants/enum.constants';

export default (sequelize, DataTypes) => {
  class ShipmentTracking extends Model {
    static associate(models) {
      ShipmentTracking.belongsTo(models.Shipment, {
        foreignKey: 'shipment_id',
        as: 'shipment',
      });

      ShipmentTracking.belongsTo(models.Box, {
        foreignKey: 'box_id',
        as: 'box',
      });

      ShipmentTracking.belongsTo(models.DriverTrip, {
        foreignKey: 'driver_trip_id',
        as: 'driverTrip',
      });

      ShipmentTracking.belongsTo(models.Location, {
        foreignKey: 'location_id',
        as: 'location',
      });

      ShipmentTracking.belongsTo(models.Location, {
        foreignKey: 'from_location_id',
        as: 'fromLocation',
      });

      ShipmentTracking.belongsTo(models.Location, {
        foreignKey: 'to_location_id',
        as: 'toLocation',
      });

      ShipmentTracking.belongsTo(models.User, {
        foreignKey: 'actor_id',
        as: 'actor',
      });
    }
  }

  ShipmentTracking.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      shipment_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      box_id: {
        type: DataTypes.STRING(21),
        allowNull: true,
      },
      driver_trip_id: {
        type: DataTypes.STRING(21),
        allowNull: true,
      },
      location_id: {
        type: DataTypes.STRING(21),
        allowNull: true,
      },
      from_location_id: {
        type: DataTypes.STRING(21),
        allowNull: true,
      },
      to_location_id: {
        type: DataTypes.STRING(21),
        allowNull: true,
      },
      actor_id: {
        type: DataTypes.STRING(21),
        allowNull: true,
      },
      event_type: {
        type: DataTypes.ENUM(...Object.values(SHIPMENT_TRACKING_EVENT)),
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING(180),
        allowNull: true,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      shipment_status: {
        type: DataTypes.STRING(40),
        allowNull: true,
      },
      metadata: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      created_at: {
        type: DataTypes.DATE(3),
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE(3),
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      sequelize,
      modelName: 'ShipmentTracking',
      tableName: 'shipment_tracking',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return ShipmentTracking;
};
