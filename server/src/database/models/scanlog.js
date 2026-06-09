'use strict';

import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class ScanLog extends Model {
    static associate(models) {
      ScanLog.belongsTo(models.Shipment, {
        foreignKey: 'shipment_id',
        as: 'shipment',
      });

      ScanLog.belongsTo(models.Route, {
        foreignKey: 'route_id',
        as: 'route',
      });

      ScanLog.belongsTo(models.Item, {
        foreignKey: 'item_id',
        as: 'item',
      });

      ScanLog.belongsTo(models.ItemRoute, {
        foreignKey: 'item_route_id',
        as: 'itemRoute',
      });

      ScanLog.belongsTo(models.User, {
        foreignKey: 'scanned_by_user_id',
        as: 'scannedBy',
      });
    }
  }

  ScanLog.init(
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
      route_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      item_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      item_route_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      scanned_by_user_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      scan_type: {
        type: DataTypes.ENUM('VALIDATE', 'PICKUP', 'DELIVERY', 'ISSUE', 'RETURN'),
        allowNull: false,
      },
      scanned_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'ScanLog',
      tableName: 'scan_logs',
      timestamps: true,
      underscored: true,
    }
  );

  return ScanLog;
};
