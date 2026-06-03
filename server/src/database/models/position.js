'use strict';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class Position extends Model {
    static associate(models) {
      Position.belongsTo(models.Division, {
        foreignKey: 'division_id',
        as: 'division',
      });
      Position.hasMany(models.User, {
        foreignKey: 'position_id',
        as: 'users',
      });
    }
  }

  Position.init(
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
      level: {
        type: DataTypes.TINYINT,
        allowNull: true,
        comment: '1=Staff, 2=Supervisor, 3=Manager, 4=Director',
      },
      division_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: 'Position',
      tableName: 'positions',
      timestamps: true,
      underscored: true,
    }
  );

  return Position;
};
