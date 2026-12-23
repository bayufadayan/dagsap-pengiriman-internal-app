import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarRole extends Model {
    static associate(models) {
      BarRole.hasMany(models.BarUserRole, {
        foreignKey: 'bar_role_id',
        as: 'userRoles',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarRole.hasMany(models.BarTypeSection, {
        foreignKey: 'response_role_id',
        as: 'typeSections',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  BarRole.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'BarRole',
      tableName: 'bar_role',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return BarRole;
};
