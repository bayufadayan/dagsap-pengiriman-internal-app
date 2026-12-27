'use strict';

import { Model } from 'sequelize';

import {
  LOCATION_ACCESS_TYPE,
  LOCATION_TYPE,
  OPERATION_MODE,
  PICKUP_METHOD,
} from '#shared/constants/enum.constants';
import { generateCompactId } from '#shared/utils/id-generator';

export default (sequelize, DataTypes) => {
  class Location extends Model {
    static associate(models) {
      Location.hasMany(models.User, {
        foreignKey: 'default_location_id',
        as: 'users',
      });

      Location.hasMany(models.Box, {
        foreignKey: 'location_id',
        as: 'boxes',
      });

      Location.hasMany(models.DriverTrip, {
        foreignKey: 'from_location_id',
        as: 'outgoingDriverTrips',
      });

      Location.hasMany(models.DriverTrip, {
        foreignKey: 'to_location_id',
        as: 'incomingDriverTrips',
      });

      Location.hasMany(models.Shipment, {
        foreignKey: 'origin_location_id',
        as: 'originShipments',
      });

      Location.hasMany(models.Shipment, {
        foreignKey: 'destination_location_id',
        as: 'destinationShipments',
      });

      Location.hasMany(models.Shipment, {
        foreignKey: 'current_location_id',
        as: 'currentShipments',
      });
    }
  }

  Location.init(
    {
      id: {
        type: DataTypes.STRING(21),
        defaultValue: generateCompactId,
        primaryKey: true,
        allowNull: false,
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
      type: {
        type: DataTypes.ENUM(...Object.values(LOCATION_TYPE)),
        allowNull: false,
        defaultValue: LOCATION_TYPE.OFFICE,
      },
      access_type: {
        type: DataTypes.ENUM(...Object.values(LOCATION_ACCESS_TYPE)),
        allowNull: false,
        defaultValue: LOCATION_ACCESS_TYPE.STANDARD,
      },
      operation_mode: {
        type: DataTypes.ENUM(...Object.values(OPERATION_MODE)),
        allowNull: false,
        defaultValue: OPERATION_MODE.STANDARD,
      },
      pickup_method: {
        type: DataTypes.ENUM(...Object.values(PICKUP_METHOD)),
        allowNull: false,
        defaultValue: PICKUP_METHOD.DRIVER_SELF_SERVICE,
      },
      area: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },
      city: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },
      address: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      phone: {
        type: DataTypes.STRING(30),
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
      modelName: 'Location',
      tableName: 'locations',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return Location;
};
