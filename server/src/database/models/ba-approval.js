import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BaApproval extends Model {
    static associate(models) {
      BaApproval.belongsTo(models.BaRecord, {
        foreignKey: 'ba_record_id',
        as: 'record',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BaApproval.belongsTo(models.BaApprovalFlowStep, {
        foreignKey: 'ba_approval_flow_step_id',
        as: 'flowStep',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  BaApproval.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      ba_record_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },
      ba_approval_flow_step_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('waiting', 'pending', 'approved', 'rejected'),
        allowNull: false,
        defaultValue: 'waiting',
      },
      decided_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      signature_url: {
        type: DataTypes.TEXT,
        allowNull: true,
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
      modelName: 'BaApproval',
      tableName: 'ba_approval',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [
        {
          fields: ['ba_record_id', 'ba_approval_flow_step_id'],
          unique: true,
          name: 'ba_approval_record_step_unique',
        },
        { fields: ['ba_approval_flow_step_id', 'status'] },
      ],
    }
  );

  return BaApproval;
};
