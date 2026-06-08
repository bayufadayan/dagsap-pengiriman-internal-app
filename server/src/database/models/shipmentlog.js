'use strict';

import { Model } from 'sequelize';
import { SHIPMENT_STATUS } from '#constants/enums.constants';

export default (sequelize, DataTypes) => {
  class Shipment extends Model {
    static associate(models) {
      Shipment.belongsTo(models.User, {
        foreignKey: 'creator_user_id',
        as: 'creator',
      });

      Shipment.hasMany(models.Route, {
        foreignKey: 'shipment_id',
        as: 'routes',
      });

      Shipment.hasMany(models.Item, {
        foreignKey: 'shipment_id',
        as: 'items',
      });

      Shipment.hasMany(models.Assignment, {
        foreignKey: 'shipment_id',
        as: 'assignments',
      });

      Shipment.hasMany(models.ShipmentLog, {
        foreignKey: 'shipment_id',
        as: 'logs',
      });

      Shipment.hasMany(models.ScanLog, {
        foreignKey: 'shipment_id',
        as: 'scanLogs',
      });
    }
  }

  Shipment.init(
    {
      id: {
        type: DataTypes.BIGINT,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      shipment_code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
      },
      creator_user_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM(...Object.values(SHIPMENT_STATUS)),
        allowNull: false,
        defaultValue: SHIPMENT_STATUS.PENDING,
      },
    },
    {
      sequelize,
      modelName: 'Shipment',
      tableName: 'shipments',
      timestamps: true,
      underscored: true,
    }
  );

  return Shipment;
};
