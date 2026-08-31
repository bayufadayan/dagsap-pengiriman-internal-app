'use strict';
import { Model } from 'sequelize';
import {
  LOCATION_TYPE,
  LOCATION_FLOW_TYPE,
  PICKUP_ASSIGNMENT_MODE,
} from '#shared/constants/enum.constants';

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
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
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
      location_flow_type: {
        type: DataTypes.ENUM(...Object.values(LOCATION_FLOW_TYPE)),
        allowNull: false,
        defaultValue: LOCATION_FLOW_TYPE.STANDARD,
      },
      pickup_assignment_mode: {
        type: DataTypes.ENUM(...Object.values(PICKUP_ASSIGNMENT_MODE)),
        allowNull: false,
        defaultValue: PICKUP_ASSIGNMENT_MODE.DRIVER_SELF_SERVICE,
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
