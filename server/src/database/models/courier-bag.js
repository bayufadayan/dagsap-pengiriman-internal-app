'use strict';
import { Model } from 'sequelize';

import { COURIER_BAG_STATUS } from '#shared/constants/enum.constants';

export default (sequelize, DataTypes) => {
  class CourierBag extends Model {
    static associate(models) {
      CourierBag.belongsTo(models.User, {
        foreignKey: 'courier_id',
        as: 'courier',
      });

      CourierBag.belongsTo(models.Shipment, {
        foreignKey: 'shipment_id',
        as: 'shipment',
      });
    }
  }

  CourierBag.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },

      courier_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },

      shipment_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },

      status: {
        type: DataTypes.ENUM(...Object.values(COURIER_BAG_STATUS)),
        allowNull: false,
        defaultValue: COURIER_BAG_STATUS.ASSIGNED,
      },

      accepted_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      delivering_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      delivered_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      added_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },

      cancelled_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      removed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'CourierBag',
      tableName: 'courier_bag',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return CourierBag;
};
