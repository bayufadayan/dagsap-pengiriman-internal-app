'use strict';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class ShipmentAssignment extends Model {
    static associate(models) {
      ShipmentAssignment.belongsTo(models.Shipment, {
        foreignKey: 'shipment_id',
        as: 'shipment',
      });
      ShipmentAssignment.belongsTo(models.User, {
        foreignKey: 'driver_user_id',
        as: 'driver',
      });
      ShipmentAssignment.belongsTo(models.User, {
        foreignKey: 'assigned_by',
        as: 'assignedBy',
      });
    }
  }

  ShipmentAssignment.init(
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
      driver_user_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      assigned_by: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      assigned_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      pickup_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      completed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM(
          'ASSIGNED',
          'IN_PROGRESS',
          'IN_TRANSIT',
          'ISSUE_REPORTED',
          'COMPLETED',
          'CANCELLED',
          'FAILED'
        ),
        allowNull: false,
        defaultValue: 'ASSIGNED',
      },
      cancellation_reason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'ShipmentAssignment',
      tableName: 'shipment_assignments',
      timestamps: true,
      underscored: true,
    }
  );

  return ShipmentAssignment;
};
