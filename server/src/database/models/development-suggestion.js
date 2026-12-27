import { Model } from 'sequelize';

import { DEVELOPMENT_SUGGESTION_STATUS } from '#shared/constants/enum.constants';
import { generateCompactId } from '#shared/utils/id-generator';

export default (sequelize, DataTypes) => {
  class DevelopmentSuggestion extends Model {
    static associate(models) {
      DevelopmentSuggestion.belongsTo(models.User, {
        foreignKey: 'submitted_by_id',
        as: 'submittedBy',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      DevelopmentSuggestion.belongsTo(models.User, {
        foreignKey: 'reviewed_by_id',
        as: 'reviewedBy',
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      });
    }
  }
  DevelopmentSuggestion.init(
    {
      id: {
        type: DataTypes.STRING(21),
        defaultValue: generateCompactId,
        primaryKey: true,
        allowNull: false,
      },
      submitted_by_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING(200),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM(...Object.values(DEVELOPMENT_SUGGESTION_STATUS)),
        allowNull: false,
        defaultValue: DEVELOPMENT_SUGGESTION_STATUS.PENDING,
      },
      admin_notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      reviewed_by_id: {
        type: DataTypes.STRING(21),
        allowNull: true,
      },
      reviewed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'DevelopmentSuggestion',
      tableName: 'development_suggestions',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [
        { fields: ['submitted_by_id', 'created_at'] },
        { fields: ['status', 'created_at'] },
        { fields: ['reviewed_by_id'] },
      ],
    }
  );
  return DevelopmentSuggestion;
};
