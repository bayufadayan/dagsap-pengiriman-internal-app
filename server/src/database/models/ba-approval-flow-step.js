import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BaApprovalFlowStep extends Model {
    static associate(models) {
      BaApprovalFlowStep.belongsTo(models.BaApprovalFlow, {
        foreignKey: 'ba_approval_flow_id',
        as: 'flow',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BaApprovalFlowStep.hasMany(models.BaPicMappingStep, {
        foreignKey: 'ba_approval_flow_step_id',
        as: 'mappingSteps',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BaApprovalFlowStep.hasMany(models.BaApproval, {
        foreignKey: 'ba_approval_flow_step_id',
        as: 'approvals',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  BaApprovalFlowStep.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      ba_approval_flow_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },
      sequence: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      label: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      position: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      role: {
        type: DataTypes.ENUM('creator', 'verificator'),
        allowNull: false,
      },
      can_request_revision: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      can_reject: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: 'BaApprovalFlowStep',
      tableName: 'ba_approval_flow_step',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [
        {
          fields: ['ba_approval_flow_id', 'sequence'],
          unique: true,
          name: 'ba_flow_step_flow_sequence_unique',
        },
      ],
    }
  );

  return BaApprovalFlowStep;
};
