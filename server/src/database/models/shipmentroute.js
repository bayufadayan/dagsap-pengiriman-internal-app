'use strict';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class ShipmentRoute extends Model {
    static associate(models) {
      ShipmentRoute.belongsTo(models.Shipment, {
        foreignKey: 'shipment_id',
        as: 'shipment',
      });
      ShipmentRoute.belongsTo(models.User, {
        foreignKey: 'recipient_user_id',
        as: 'recipient',
      });
      ShipmentRoute.belongsTo(models.OfficeLocation, {
        foreignKey: 'office_location_id',
        as: 'location',
      });
      ShipmentRoute.hasMany(models.ItemConditionLog, {
        foreignKey: 'shipment_route_id',
        as: 'conditionLogs',
      });
    }
  }

  ShipmentRoute.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      shipment_id: {
        type: DataTypes.BIGINT,
        allowNull: false,
      },
      recipient_user_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      office_location_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      route_order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      route_type: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      status: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      receive_at: {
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
      modelName: 'ShipmentRoute',
      tableName: 'shipment_routes',
      timestamps: true,
      underscored: true,
    }
  );
  return ShipmentRoute;
};
