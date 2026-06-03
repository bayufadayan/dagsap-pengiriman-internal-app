'use strict';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class ItemConditionLog extends Model {
    static associate(models) {
      ItemConditionLog.belongsTo(models.ShipmentItem, {
        foreignKey: 'shipment_item_id',
        as: 'item',
      });
      ItemConditionLog.belongsTo(models.ShipmentRoute, {
        foreignKey: 'shipment_route_id',
        as: 'route',
      });
      ItemConditionLog.belongsTo(models.User, {
        foreignKey: 'checked_by_user_id',
        as: 'checkedBy',
      });
    }
  }

  ItemConditionLog.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      shipment_item_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      shipment_route_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      checked_by_user_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      condition_status: {
        type: DataTypes.ENUM('GOOD', 'DAMAGED', 'MISSING', 'SUSPECTED_DAMAGED'),
        allowNull: false,
        defaultValue: 'GOOD',
      },
      photo_url: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'ItemConditionLog',
      tableName: 'item_condition_logs',
      timestamps: true,
      underscored: true,
    }
  );

  return ItemConditionLog;
};
