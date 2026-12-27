import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BaApprovalFlow extends Model {
    static associate(models) {
      BaApprovalFlow.belongsTo(models.BaType, {
        foreignKey: 'ba_type_id',
        as: 'type',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BaApprovalFlow.hasMany(models.BaApprovalFlowStep, {
        foreignKey: 'ba_approval_flow_id',
        as: 'steps',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BaApprovalFlow.hasMany(models.BaPicMapping, {
        foreignKey: 'ba_approval_flow_id',
        as: 'mappings',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BaApprovalFlow.hasMany(models.BaRecord, {
        foreignKey: 'ba_approval_flow_id',
        as: 'records',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  BaApprovalFlow.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      ba_type_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      is_default: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      status: {
        type: DataTypes.ENUM('draft', 'active', 'inactive'),
        allowNull: false,
        defaultValue: 'draft',
      },
    },
    {
      sequelize,
      modelName: 'BaApprovalFlow',
      tableName: 'ba_approval_flow',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return BaApprovalFlow;
};
