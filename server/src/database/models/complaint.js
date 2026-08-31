'use strict';
import { Model } from 'sequelize';
import { COMPLAINT_STATUS } from '#shared/constants/enum.constants';

export default (sequelize, DataTypes) => {
  class Complaint extends Model {
    static associate(models) {
      Complaint.belongsTo(models.Shipment, {
        foreignKey: 'shipment_id',
        as: 'shipment',
      });

      Complaint.belongsTo(models.User, {
        foreignKey: 'reported_by_id',
        as: 'reportedBy',
      });

      Complaint.belongsTo(models.User, {
        foreignKey: 'assigned_to_id',
        as: 'assignedTo',
      });

      Complaint.hasMany(models.NotificationLog, {
        foreignKey: 'complaint_id',
        as: 'notifications',
      });
    }
  }

  Complaint.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      shipment_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      reported_by_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      assigned_to_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM(...Object.values(COMPLAINT_STATUS)),
        allowNull: false,
        defaultValue: COMPLAINT_STATUS.OPEN,
      },
      resolution_note: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      resolved_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      closed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'Complaint',
      tableName: 'complaints',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return Complaint;
};
