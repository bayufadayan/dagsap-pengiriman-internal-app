'use strict';

import { ITEM_STATUS, ITEM_TYPE } from '#constants/enums.constants';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class ShipmentItem extends Model {
    static associate(models) {
      ShipmentItem.belongsTo(models.Shipment, {
        foreignKey: 'shipment_id',
        as: 'shipment',
      });

      ShipmentItem.belongsTo(models.Recipient, {
        foreignKey: 'recipient_id',
        as: 'recipient',
      });

      ShipmentItem.hasMany(models.ItemRoute, {
        foreignKey: 'item_id',
        as: 'itemRoutes',
      });

      ShipmentItem.hasMany(models.ScanLog, {
        foreignKey: 'item_id',
        as: 'scanLogs',
      });
    }
  }

  ShipmentItem.init(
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
      recipient_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      item_code: {
        type: DataTypes.STRING(100),
        allowNull: true,
        unique: true,
      },
      item_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      item_type: {
        type: DataTypes.ENUM(...Object.values(ITEM_TYPE)),
        allowNull: false,
        defaultValue: ITEM_TYPE.PACKAGE,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      img_item_url: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      img_qrcode_url: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      is_round_trip: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      status: {
        type: DataTypes.ENUM(...Object.values(ITEM_STATUS)),
        allowNull: false,
        defaultValue: ITEM_STATUS.PENDING,
      },
    },
    {
      sequelize,
      modelName: 'Item',
      tableName: 'items',
      timestamps: true,
      underscored: true,
    }
  );

  return ShipmentItem;
};
