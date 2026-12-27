import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BaPicMapping extends Model {
    static associate(models) {
      BaPicMapping.belongsTo(models.BaApprovalFlow, {
        foreignKey: 'ba_approval_flow_id',
        as: 'flow',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BaPicMapping.hasMany(models.BaPicMappingStep, {
        foreignKey: 'ba_pic_mapping_id',
        as: 'steps',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BaPicMapping.hasMany(models.BaRecord, {
        foreignKey: 'ba_pic_mapping_id',
        as: 'records',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  BaPicMapping.init(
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
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      version: {
        type: DataTypes.INTEGER,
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
      modelName: 'BaPicMapping',
      tableName: 'ba_pic_mapping',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [
        {
          fields: ['ba_approval_flow_id', 'version'],
          unique: true,
          name: 'ba_pic_mapping_flow_version_unique',
        },
      ],
    }
  );

  return BaPicMapping;
};
