'use strict';
import { Model } from 'sequelize';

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
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      shipment_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      box_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      driver_trip_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      location_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      from_location_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      to_location_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      actor_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      event_type: {
        type: DataTypes.ENUM(
          'created',
          'scanned_by_origin_pic',
          'added_to_box',
          'pickup_scanned_by_driver',
          'driver_destination_set',
          'departed',
          'arrived_at_location',
          'scanned_by_pic_at_location',
          'sorted_at_location',
          'forwarded_to_next_box',
          'arrived_at_destination',
          'handed_to_recipient',
          'confirmed_by_recipient',
          'return_requested',
          'return_shipment_created',
          'complaint_created',
          'status_changed',
          'cancelled'
        ),
        allowNull: false,
      },
      shipment_status: {
        type: DataTypes.STRING(40),
        allowNull: true,
      },
      visibility: {
        type: DataTypes.ENUM('public', 'internal'),
        allowNull: false,
        defaultValue: 'public',
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      metadata: {
        type: DataTypes.JSON,
        allowNull: true,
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
