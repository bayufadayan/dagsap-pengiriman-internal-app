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
      ShipmentItem.hasMany(models.ItemRoute, {
        foreignKey: 'item_id',
        as: 'itemRoutes',
      });
      ShipmentItem.hasMany(models.ScanLog, {
        foreignKey: 'shipment_item_id',
        as: 'scans',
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
        defaultValue: 'PACKAGE',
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
        defaultValue: 'PENDING',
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
