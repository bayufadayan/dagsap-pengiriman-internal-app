'use strict';

import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class AdminActionLog extends Model {
    static associate(models) {
      AdminActionLog.belongsTo(models.User, {
        foreignKey: 'actor_user_id',
        as: 'actor',
      });

      AdminActionLog.belongsTo(models.User, {
        foreignKey: 'on_behalf_of_user_id',
        as: 'representedUser',
      });
    }
  }

  AdminActionLog.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      actor_user_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      on_behalf_of_user_id: {
        type: DataTypes.STRING(21),
        allowNull: true,
      },
      action: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      entity_type: {
        type: DataTypes.STRING(60),
        allowNull: false,
      },
      entity_id: {
        type: DataTypes.STRING(80),
        allowNull: false,
      },
      before_data: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      after_data: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      reason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      metadata: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'AdminActionLog',
      tableName: 'admin_action_logs',
      underscored: true,
      timestamps: false,
    }
  );

  return AdminActionLog;
};
