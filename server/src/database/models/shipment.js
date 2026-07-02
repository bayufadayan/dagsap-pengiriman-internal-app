'use strict';
import { Model } from 'sequelize';
import { SHIPMENT_STATUS, SHIPMENT_CATEGORY } from '#constants/enums.constants';

export default (sequelize, DataTypes) => {
  class Shipment extends Model {
    static associate(models) {
      Shipment.belongsTo(models.User, {
        foreignKey: 'created_by_id',
        as: 'createdBy',
      });

      Shipment.belongsTo(models.User, {
        foreignKey: 'sender_id',
        as: 'sender',
      });

      Shipment.belongsTo(models.User, {
        foreignKey: 'recipient_id',
        as: 'recipient',
      });

      Shipment.belongsTo(models.Location, {
        foreignKey: 'origin_location_id',
        as: 'originLocation',
      });

      Shipment.belongsTo(models.Location, {
        foreignKey: 'destination_location_id',
        as: 'destinationLocation',
      });

      Shipment.belongsTo(models.Location, {
        foreignKey: 'current_location_id',
        as: 'currentLocation',
      });

      Shipment.belongsTo(models.Box, {
        foreignKey: 'current_box_id',
        as: 'currentBox',
      });

      Shipment.belongsTo(models.DriverTrip, {
        foreignKey: 'current_driver_trip_id',
        as: 'currentDriverTrip',
      });

      Shipment.belongsTo(models.Shipment, {
        foreignKey: 'parent_shipment_id',
        as: 'parentShipment',
      });

      Shipment.hasMany(models.Shipment, {
        foreignKey: 'parent_shipment_id',
        as: 'returnShipments',
      });

      Shipment.hasMany(models.ShipmentItem, {
        foreignKey: 'shipment_id',
        as: 'items',
      });

      Shipment.hasMany(models.BoxShipment, {
        foreignKey: 'shipment_id',
        as: 'boxShipments',
      });

      Shipment.belongsToMany(models.Box, {
        through: models.BoxShipment,
        foreignKey: 'shipment_id',
        otherKey: 'box_id',
        as: 'boxes',
      });

      Shipment.hasMany(models.ShipmentTracking, {
        foreignKey: 'shipment_id',
        as: 'trackingLogs',
      });

      Shipment.hasMany(models.DeliveryProof, {
        foreignKey: 'shipment_id',
        as: 'deliveryProofs',
      });

      Shipment.hasMany(models.Complaint, {
        foreignKey: 'shipment_id',
        as: 'complaints',
      });

      Shipment.hasMany(models.NotificationLog, {
        foreignKey: 'shipment_id',
        as: 'notifications',
      });
    }
  }
  Shipment.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      code: {
        type: DataTypes.STRING(80),
        allowNull: false,
        unique: true,
      },
      created_by_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      shipment_category: {
        type: DataTypes.ENUM(...Object.values(SHIPMENT_CATEGORY)),
        allowNull: false,
        defaultValue: SHIPMENT_CATEGORY.DOCUMENT,
      },
      sender_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      sender_name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      sender_phone: {
        type: DataTypes.STRING(30),
        allowNull: true,
      },
      recipient_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      recipient_name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      recipient_alias: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },
      recipient_phone: {
        type: DataTypes.STRING(30),
        allowNull: true,
      },
      origin_location_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      destination_location_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      current_location_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      current_box_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      current_driver_trip_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM(...Object.values(SHIPMENT_STATUS)),
        allowNull: false,
        defaultValue: SHIPMENT_STATUS.PENDING,
      },
      is_round_trip: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      parent_shipment_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      img_qrcode_url: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      confirmed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      completed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      cancelled_at: {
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
      modelName: 'Shipment',
      tableName: 'shipments',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return Shipment;
};
