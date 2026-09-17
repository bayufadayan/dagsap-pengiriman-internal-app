'use strict';
import { Model } from 'sequelize';

import { BOXES_STATUS } from '#shared/constants/enum.constants';
import { generateCompactId } from '#shared/utils/id-generator';

export default (sequelize, DataTypes) => {
  class Box extends Model {
    static associate(models) {
      Box.belongsTo(models.Location, {
        foreignKey: 'location_id',
        as: 'location',
      });

      Box.belongsTo(models.Location, {
        foreignKey: 'destination_location_id',
        as: 'destinationLocation',
      });

      Box.hasMany(models.BoxShipment, {
        foreignKey: 'box_id',
        as: 'boxShipments',
      });

      Box.belongsToMany(models.Shipment, {
        through: models.BoxShipment,
        foreignKey: 'box_id',
        otherKey: 'shipment_id',
        as: 'shipments',
      });

      Box.hasOne(models.DriverTrip, {
        foreignKey: 'box_id',
        as: 'driverTrip',
      });

      Box.hasMany(models.ShipmentTracking, {
        foreignKey: 'box_id',
        as: 'trackingLogs',
      });
    }
  }

  Box.init(
    {
      id: {
        type: DataTypes.STRING(21),
        defaultValue: generateCompactId,
        primaryKey: true,
        allowNull: false,
      },
      code: {
        type: DataTypes.STRING(80),
        allowNull: false,
        unique: true,
      },
      name: {
        type: DataTypes.STRING(120),
        allowNull: true,
      },
      location_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      destination_location_id: {
        type: DataTypes.STRING(21),
        allowNull: true,
      },
      box_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM(...Object.values(BOXES_STATUS)),
        allowNull: false,
        defaultValue: BOXES_STATUS.OPEN,
      },
      locked_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      picked_up_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      completed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'Box',
      tableName: 'boxes',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return Box;
};
