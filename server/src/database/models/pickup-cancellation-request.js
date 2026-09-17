'use strict';
import { Model } from 'sequelize';

import { PICKUP_CANCELLATION_STATUS } from '#shared/constants/enum.constants';
import { generateCompactId } from '#shared/utils/id-generator';

export default (sequelize, DataTypes) => {
  class PickupCancellationRequest extends Model {
    static associate(models) {
      PickupCancellationRequest.belongsTo(models.DriverTrip, {
        foreignKey: 'driver_trip_id',
        as: 'driverTrip',
      });

      PickupCancellationRequest.belongsTo(models.Box, {
        foreignKey: 'box_id',
        as: 'box',
      });

      PickupCancellationRequest.belongsTo(models.User, {
        foreignKey: 'driver_id',
        as: 'driver',
      });

      PickupCancellationRequest.belongsTo(models.User, {
        foreignKey: 'requested_by_id',
        as: 'requestedBy',
      });

      PickupCancellationRequest.belongsTo(models.User, {
        foreignKey: 'reviewed_by_id',
        as: 'reviewedBy',
      });

      PickupCancellationRequest.belongsTo(models.Location, {
        foreignKey: 'origin_location_id',
        as: 'originLocation',
      });
    }
  }

  PickupCancellationRequest.init(
    {
      id: {
        type: DataTypes.STRING(21),
        defaultValue: generateCompactId,
        primaryKey: true,
        allowNull: false,
      },
      driver_trip_id: {
        type: DataTypes.STRING(21),
        allowNull: true,
      },
      trip_code: {
        type: DataTypes.STRING(80),
        allowNull: false,
      },
      box_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      driver_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      origin_location_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      requested_by_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      reviewed_by_id: {
        type: DataTypes.STRING(21),
        allowNull: true,
      },
      reason: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM(...Object.values(PICKUP_CANCELLATION_STATUS)),
        allowNull: false,
        defaultValue: PICKUP_CANCELLATION_STATUS.PENDING,
      },
      review_notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      requested_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      reviewed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'PickupCancellationRequest',
      tableName: 'pickup_cancellation_requests',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return PickupCancellationRequest;
};
