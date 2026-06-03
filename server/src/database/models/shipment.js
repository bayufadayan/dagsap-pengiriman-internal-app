'use strict';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class Shipment extends Model {
    static associate(models) {
      Shipment.belongsTo(models.User, {
        foreignKey: 'creator_user_id',
        as: 'creator',
      });
      Shipment.hasMany(models.ShipmentItem, {
        foreignKey: 'shipment_id',
        as: 'items',
      });
      Shipment.hasMany(models.ShipmentRoute, {
        foreignKey: 'shipment_id',
        as: 'routes',
      });
      Shipment.hasMany(models.ShipmentAssignment, {
        foreignKey: 'shipment_id',
        as: 'assignments',
      });
      Shipment.hasMany(models.ShipmentLog, {
        foreignKey: 'shipment_id',
        as: 'logs',
      });
      Shipment.hasMany(models.ScanLog, {
        foreignKey: 'shipment_id',
        as: 'scanLogs',
      });
    }
  }

  Shipment.init(
    {
      id: {
        type: DataTypes.BIGINT,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      shipment_code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
      },
      creator_user_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      is_round_trip: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      current_route_order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      status: {
        type: DataTypes.ENUM(
          'PENDING',
          'DRIVER_ASSIGNED',
          'IN_TRANSIT',
          'PARTIAL_DELIVERED',
          'COMPLETED',
          'CANCELLED',
          'DELAYED',
          'FAILED'
        ),
        allowNull: false,
        defaultValue: 'PENDING',
      },
    },
    {
      sequelize,
      modelName: 'Shipment',
      tableName: 'shipments',
      timestamps: true,
      underscored: true,
    }
  );

  return Shipment;
};
