'use strict';
import { ASSIGNMENT_STATUS } from '#constants/enums.constants';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class Assignment extends Model {
    static associate(models) {
      Assignment.belongsTo(models.Shipment, {
        foreignKey: 'shipment_id',
        as: 'shipment',
      });
      Assignment.belongsTo(models.User, {
        foreignKey: 'driver_user_id',
        as: 'driver',
      });
      Assignment.belongsTo(models.User, {
        foreignKey: 'assigned_by',
        as: 'assignedBy',
      });
    }
  }

  Assignment.init(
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
        type: DataTypes.ENUM(...Object.values(ASSIGNMENT_STATUS)),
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
      modelName: 'Assignment',
      tableName: 'assignments',
      timestamps: true,
      underscored: true,
    }
  );

  return Assignment;
};
