'use strict';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class DeliveryProof extends Model {
    static associate(models) {
      DeliveryProof.belongsTo(models.Route, {
        foreignKey: 'route_id',
        as: 'route',
      });
      DeliveryProof.belongsTo(models.User, {
        foreignKey: 'driver_user_id',
        as: 'driver',
      });
    }
  }

  DeliveryProof.init(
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
      driver_user_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      photo_url: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'DeliveryProof',
      tableName: 'delivery_proofs',
      timestamps: true,
      underscored: true,
    }
  );

  return DeliveryProof;
};
