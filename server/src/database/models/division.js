'use strict';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class Division extends Model {
    static associate(models) {
      Division.hasMany(models.Position, {
        foreignKey: 'division_id',
        as: 'positions',
      });
    }
  }

  Division.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      code: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: 'Division',
      tableName: 'divisions',
      timestamps: true,
      underscored: true,
    }
  );

  return Division;
};
