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

      ShipmentItemRoute.belongsTo(models.User, {
        foreignKey: 'pickup_scanned_by_user_id',
        as: 'pickupScannedBy',
      });

      ShipmentItemRoute.belongsTo(models.User, {
        foreignKey: 'delivery_scanned_by_user_id',
        as: 'deliveryScannedBy',
      });

      ShipmentItemRoute.hasMany(models.ScanLog, {
        foreignKey: 'item_route_id',
        as: 'scanLogs',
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
      pickup_scanned_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      pickup_scanned_by_user_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      is_scanned_delivery: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      delivery_scanned_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      delivery_scanned_by_user_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM(...Object.values(ITEM_ROUTE_STATUS)),
        allowNull: false,
        defaultValue: ITEM_ROUTE_STATUS.PENDING,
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
