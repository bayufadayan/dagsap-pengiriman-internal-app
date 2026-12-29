import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BaRecord extends Model {
    static associate(models) {
      BaRecord.belongsTo(models.BaType, {
        foreignKey: 'ba_type_id',
        as: 'type',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BaRecord.belongsTo(models.BaApprovalFlow, {
        foreignKey: 'ba_approval_flow_id',
        as: 'flow',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BaRecord.belongsTo(models.BaPicMapping, {
        foreignKey: 'ba_pic_mapping_id',
        as: 'mapping',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BaRecord.belongsTo(models.User, {
        foreignKey: 'creator_id',
        as: 'creator',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BaRecord.hasMany(models.BaApproval, {
        foreignKey: 'ba_record_id',
        as: 'approvals',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  BaRecord.init(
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
      ba_approval_flow_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },
      ba_pic_mapping_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },
      creator_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      ba_number: {
        type: DataTypes.STRING(100),
        allowNull: true,
        unique: true,
      },
      ba_number_sequence: {
        type: DataTypes.STRING(7),
        allowNull: true,
        unique: true,
      },
      field_values: {
        type: DataTypes.JSON,
        allowNull: false,
      },
      revision_history: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM('draft', 'pending', 'approved', 'rejected', 'revision_requested'),
        allowNull: false,
        defaultValue: 'draft',
      },
    },
    {
      sequelize,
      modelName: 'BaRecord',
      tableName: 'ba_record',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [{ fields: ['creator_id'] }, { fields: ['status'] }],
    }
  );

  return BaRecord;
};
