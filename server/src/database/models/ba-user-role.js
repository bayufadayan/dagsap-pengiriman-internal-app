import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BaUserRole extends Model {
    static associate(models) {
      BaUserRole.belongsTo(models.User, {
        foreignKey: 'user_id',
        as: 'user',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });
    }
  }

  BaUserRole.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      role: {
        type: DataTypes.ENUM('creator', 'verificator'),
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'BaUserRole',
      tableName: 'ba_user_role',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [
        {
          fields: ['user_id', 'role'],
          unique: true,
          name: 'ba_user_role_user_id_role_unique',
        },
      ],
    }
  );

  return BaUserRole;
};
