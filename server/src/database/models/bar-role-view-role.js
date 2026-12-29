import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarRoleViewRole extends Model {}

  BarRoleViewRole.init({
    role_id: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false },
    visible_role_id: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false },
  }, {
    sequelize,
    modelName: 'BarRoleViewRole',
    tableName: 'bar_role_view_role',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  });
  return BarRoleViewRole;
};
