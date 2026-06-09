'use strict';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class ShipmentLog extends Model {
    static associate(models) {
      ShipmentLog.belongsTo(models.Shipment, {
        foreignKey: 'shipment_id',
        as: 'shipment',
      });

      ShipmentLog.belongsTo(models.User, {
        foreignKey: 'actor_user_id',
        as: 'actor',
      });
    }
  }

  ShipmentLog.init(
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
      actor_user_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      action: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'ShipmentLog',
      tableName: 'shipment_logs',
      timestamps: true,
      underscored: true,
    }
  );

  return ShipmentLog;
};
