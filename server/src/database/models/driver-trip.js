'use strict';

import { Model } from 'sequelize';

import { DRIVER_TRIP_TYPE, TRIP_STATUS } from '#shared/constants/enum.constants';
import { generateCompactId } from '#shared/utils/id-generator';

export default (sequelize, DataTypes) => {
  class DriverTrip extends Model {
    static associate(models) {
      DriverTrip.belongsTo(models.User, {
        foreignKey: 'driver_id',
        as: 'driver',
      });

      DriverTrip.belongsTo(models.User, {
        foreignKey: 'kenek_id',
        as: 'kenek',
      });

      DriverTrip.belongsTo(models.Box, {
        foreignKey: 'box_id',
        as: 'box',
      });

      DriverTrip.belongsTo(models.Location, {
        foreignKey: 'from_location_id',
        as: 'fromLocation',
      });

      DriverTrip.belongsTo(models.Location, {
        foreignKey: 'to_location_id',
        as: 'toLocation',
      });

      DriverTrip.hasMany(models.Shipment, {
        foreignKey: 'current_driver_trip_id',
        as: 'currentShipments',
      });

      DriverTrip.hasMany(models.ShipmentTracking, {
        foreignKey: 'driver_trip_id',
        as: 'trackingLogs',
      });

      DriverTrip.hasMany(models.PickupCancellationRequest, {
        foreignKey: 'driver_trip_id',
        as: 'cancellationRequests',
      });
    }
  }
  DriverTrip.init(
    {
      id: {
        type: DataTypes.STRING(21),
        defaultValue: generateCompactId,
        primaryKey: true,
        allowNull: false,
      },
      code: {
        type: DataTypes.STRING(80),
        allowNull: false,
        unique: true,
      },
      trip_type: {
        type: DataTypes.ENUM(...Object.values(DRIVER_TRIP_TYPE)),
        allowNull: false,
        defaultValue: DRIVER_TRIP_TYPE.STANDARD,
      },
      driver_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      kenek_id: {
        type: DataTypes.STRING(21),
        allowNull: true,
        defaultValue: null,
      },
      box_id: {
        type: DataTypes.STRING(21),
        allowNull: true,
      },
      from_location_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      to_location_id: {
        type: DataTypes.STRING(21),
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM(...Object.values(TRIP_STATUS)),
        allowNull: false,
        defaultValue: TRIP_STATUS.ASSIGNED,
      },
      departed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      arrived_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      completed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'DriverTrip',
      tableName: 'driver_trips',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return DriverTrip;
};
