'use strict';

import { RECIPIENT_STATUS } from '#constants/enums.constants';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class Recipient extends Model {
    static associate(models) {
      Recipient.belongsTo(models.Route, {
        foreignKey: 'route_id',
        as: 'route',
      });

      Recipient.belongsTo(models.User, {
        foreignKey: 'recipient_user_id',
        as: 'recipientUser',
      });

      Recipient.hasMany(models.Item, {
        foreignKey: 'recipient_id',
        as: 'items',
      });
    }
  }

  Recipient.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      route_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      recipient_user_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM(...Object.values(RECIPIENT_STATUS)),
        allowNull: false,
        defaultValue: RECIPIENT_STATUS.PENDING,
      },
      received_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'Recipient',
      tableName: 'recipients',
      timestamps: true,
      underscored: true,
    }
  );

  return Recipient;
};
