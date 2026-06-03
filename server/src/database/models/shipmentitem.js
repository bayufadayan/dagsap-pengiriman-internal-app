'use strict';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class ShipmentItem extends Model {
    static associate(models) {
      ShipmentItem.belongsTo(models.Shipment, {
        foreignKey: 'shipment_id',
        as: 'shipment',
      });
      ShipmentItem.hasMany(models.ScanLog, {
        foreignKey: 'shipment_item_id',
        as: 'scans',
      });
      ShipmentItem.hasMany(models.ItemConditionLog, {
        foreignKey: 'shipment_item_id',
        as: 'conditionLogs',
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
        type: DataTypes.ENUM('DOCUMENT', 'PACKAGE'),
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
      status: {
        type: DataTypes.ENUM('PENDING', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED', 'LOST', 'DAMAGED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },
    },
    {
      sequelize,
      modelName: 'ShipmentItem',
      tableName: 'shipment_items',
      timestamps: true,
      underscored: true,
    }
  );

  return ShipmentItem;
};
