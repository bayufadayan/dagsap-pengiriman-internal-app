'use strict';

import { Model } from 'sequelize';

import { ROLE } from '#shared/constants/enum.constants';

export default (sequelize, DataTypes) => {
  class UserRole extends Model {
    static associate(models) {
      UserRole.belongsTo(models.User, {
        foreignKey: 'user_id',
        as: 'user',
      });
    }
  }

  UserRole.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },

      user_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },

      role: {
        type: DataTypes.ENUM(...Object.values(ROLE)),
        allowNull: false,
        comment: 'Role yang dimiliki user',
      },
    },
    {
      sequelize,
      modelName: 'UserRole',
      tableName: 'user_roles',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [
        {
          fields: ['user_id'],
        },
        {
          fields: ['role'],
        },
        {
          unique: true,
          fields: ['user_id', 'role'],
          name: 'user_roles_user_id_role_unique',
        },
      ],
    }
  );

  return UserRole;
};
