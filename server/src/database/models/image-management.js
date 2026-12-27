'use strict';

import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class ImageManagement extends Model {
    static associate(models) {
      ImageManagement.belongsTo(models.User, {
        foreignKey: 'uploaded_by_id',
        as: 'uploadedBy',
      });
    }
  }

  ImageManagement.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      source_type: {
        type: DataTypes.STRING(40),
        allowNull: false,
      },
      source_row_id: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      uploaded_by_id: {
        type: DataTypes.STRING(21),
        allowNull: true,
      },
      image_url: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      file_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      original_file_name: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      external_full_path: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      mime_type: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      file_size: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },
      deleted_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'ImageManagement',
      tableName: 'image_management',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return ImageManagement;
};
