import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BaPicMappingStep extends Model {
    static associate(models) {
      BaPicMappingStep.belongsTo(models.BaPicMapping, {
        foreignKey: 'ba_pic_mapping_id',
        as: 'mapping',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BaPicMappingStep.belongsTo(models.BaApprovalFlowStep, {
        foreignKey: 'ba_approval_flow_step_id',
        as: 'flowStep',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BaPicMappingStep.belongsTo(models.User, {
        foreignKey: 'user_id',
        as: 'user',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  BaPicMappingStep.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      ba_pic_mapping_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },
      ba_approval_flow_step_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },
      user_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'BaPicMappingStep',
      tableName: 'ba_pic_mapping_step',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [
        {
          fields: ['ba_pic_mapping_id', 'ba_approval_flow_step_id'],
          unique: true,
          name: 'ba_pic_mapping_step_mapping_step_unique',
        },
        { fields: ['user_id'] },
      ],
    }
  );

  return BaPicMappingStep;
};
