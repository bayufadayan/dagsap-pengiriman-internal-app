import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarUserRole extends Model {
    static associate(models) {
      BarUserRole.belongsTo(models.User, {
        foreignKey: 'user_id',
        as: 'user',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarUserRole.belongsTo(models.BarRole, {
        foreignKey: 'bar_role_id',
        as: 'role',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  BarUserRole.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      bar_role_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      area: {
        type: DataTypes.ENUM('all', 'barat', 'timur'),
        allowNull: false,
        defaultValue: 'all',
      },
    },
    {
      sequelize,
      modelName: 'BarUserRole',
      tableName: 'bar_user_role',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [{ unique: true, fields: ['user_id', 'bar_role_id'] }],
    }
  );

  return BarUserRole;
};
