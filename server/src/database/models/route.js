'use strict';
import { ROUTE_STATUS } from '#constants/enums.constants';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class Route extends Model {
    static associate(models) {
      Route.belongsTo(models.Shipment, {
        foreignKey: 'shipment_id',
        as: 'shipment',
      });
      Route.belongsTo(models.OfficeLocation, {
        foreignKey: 'office_location_id',
        as: 'location',
      });
      Route.hasMany(models.ShipmentRecipient, {
        foreignKey: 'route_id',
        as: 'recipients',
      });
      Route.hasMany(models.ShipmentItemRoute, {
        foreignKey: 'route_id',
        as: 'itemRoutes',
      });
      Route.hasOne(models.ShipmentDeliveryProof, {
        foreignKey: 'route_id',
        as: 'deliveryProof',
      });
      Route.hasMany(models.ItemConditionLog, {
        foreignKey: 'shipment_route_id',
        as: 'conditionLogs',
      });
    }
  }

  Route.init(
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
      office_location_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      route_order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      status: {
        type: DataTypes.ENUM(...Object.values(ROUTE_STATUS)),
        allowNull: false,
        defaultValue: 'PENDING',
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
      modelName: 'Route',
      tableName: 'routes',
      timestamps: true,
      underscored: true,
    }
  );

  return Route;
};
