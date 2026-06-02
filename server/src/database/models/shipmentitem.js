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
      },
      item_name: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      item_type: {
        type: DataTypes.STRING(50),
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
      img_barcode_url: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      status: {
        type: DataTypes.STRING(50),
        allowNull: true,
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
