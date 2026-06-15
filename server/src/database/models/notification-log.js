'use strict';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class NotificationLog extends Model {
    static associate(models) {
      NotificationLog.belongsTo(models.User, {
        foreignKey: 'receiver_id',
        as: 'receiver',
      });

      NotificationLog.belongsTo(models.User, {
        foreignKey: 'sender_id',
        as: 'sender',
      });

      NotificationLog.belongsTo(models.Shipment, {
        foreignKey: 'shipment_id',
        as: 'shipment',
      });

      NotificationLog.belongsTo(models.Complaint, {
        foreignKey: 'complaint_id',
        as: 'complaint',
      });
    }
  }

  NotificationLog.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      receiver_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      sender_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      shipment_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      complaint_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      type: {
        type: DataTypes.ENUM('shipment', 'complaint', 'round_trip', 'system'),
        allowNull: false,
        defaultValue: 'system',
      },
      title: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      payload: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      is_read: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      read_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'NotificationLog',
      tableName: 'notification_logs',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return NotificationLog;
};
