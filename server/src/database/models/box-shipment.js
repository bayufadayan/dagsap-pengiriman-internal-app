'use strict';

import { Model } from 'sequelize';

import { BOX_SHIPMENT_SOURCE } from '#shared/constants/enum.constants';

export default (sequelize, DataTypes) => {
  class BoxShipment extends Model {
    static associate(models) {
      BoxShipment.belongsTo(models.Box, {
        foreignKey: 'box_id',
        as: 'box',
      });

      BoxShipment.belongsTo(models.Shipment, {
        foreignKey: 'shipment_id',
        as: 'shipment',
      });

      BoxShipment.belongsTo(models.User, {
        foreignKey: 'added_by_id',
        as: 'addedBy',
      });
    }
  }

  BoxShipment.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      box_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      shipment_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      added_by_id: {
        type: DataTypes.STRING(21),
        allowNull: true,
      },
      source: {
        type: DataTypes.ENUM(...Object.values(BOX_SHIPMENT_SOURCE)),
        allowNull: false,
        defaultValue: BOX_SHIPMENT_SOURCE.PIC,
      },
      added_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      removed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'BoxShipment',
      tableName: 'box_shipments',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return BoxShipment;
};
