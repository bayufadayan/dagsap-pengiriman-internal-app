'use strict';
import { ITEM_ROUTE_STATUS } from '#constants/enums.constants';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class ShipmentItemRoute extends Model {
    static associate(models) {
      ShipmentItemRoute.belongsTo(models.Item, {
        foreignKey: 'item_id',
        as: 'item',
      });
      ShipmentItemRoute.belongsTo(models.Route, {
        foreignKey: 'route_id',
        as: 'route',
      });
    }
  }

  ShipmentItemRoute.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      item_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      route_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      is_scanned_pickup: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      is_scanned_delivery: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      status: {
        type: DataTypes.ENUM(...Object.values(ITEM_ROUTE_STATUS)),
        allowNull: false,
        defaultValue: 'PENDING',
      },
    },
    {
      sequelize,
      modelName: 'ItemRoute',
      tableName: 'item_routes',
      timestamps: true,
      underscored: true,
    }
  );

  return ShipmentItemRoute;
};
