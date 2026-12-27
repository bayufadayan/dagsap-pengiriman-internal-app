import { Model } from 'sequelize';

import { UPDATE_STATUS } from '#shared/constants/enum.constants';
import { generateCompactId } from '#shared/utils/id-generator';

export default (sequelize, DataTypes) => {
  class Update extends Model {
    static associate(models) {
      Update.belongsTo(models.User, {
        foreignKey: 'created_by_id',
        as: 'createdBy',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }
  Update.init(
    {
      id: {
        type: DataTypes.STRING(21),
        defaultValue: generateCompactId,
        primaryKey: true,
        allowNull: false,
      },
      base_version: {
        type: DataTypes.STRING(7),
        allowNull: false,
      },
      release_number: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
      },
      version: {
        type: DataTypes.STRING(30),
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING(200),
        allowNull: false,
      },
      content: {
        type: DataTypes.JSON,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM(...Object.values(UPDATE_STATUS)),
        allowNull: false,
        defaultValue: UPDATE_STATUS.DRAFT,
      },
      publish_at: {
        type: DataTypes.DATE(3),
        allowNull: true,
      },
      target_location_ids: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      modal_expires_at: {
        type: DataTypes.DATE(3),
        allowNull: true,
      },
      modal_stopped_at: {
        type: DataTypes.DATE(3),
        allowNull: true,
      },
      created_by_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'Update',
      tableName: 'updates',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [
        { fields: ['version'], unique: true, name: 'updates_version_unique' },
        {
          fields: ['base_version', 'release_number'],
          unique: true,
          name: 'updates_base_release_unique',
        },
        { fields: ['status', 'publish_at'], name: 'updates_status_publish_at' },
        { fields: ['created_by_id'] },
      ],
    }
  );
  return Update;
};
