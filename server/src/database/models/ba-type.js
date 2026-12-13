import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BaType extends Model {
    static associate(models) {
      BaType.hasMany(models.BaApprovalFlow, {
        foreignKey: 'ba_type_id',
        as: 'flows',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BaType.hasMany(models.BaRecord, {
        foreignKey: 'ba_type_id',
        as: 'records',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  BaType.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      code: { type: DataTypes.STRING(50), allowNull: false, unique: true },
      name: { type: DataTypes.STRING(100), allowNull: false },
      template_url: { type: DataTypes.STRING(500), allowNull: false },
      fields: { type: DataTypes.JSON, allowNull: false },
      status: {
        type: DataTypes.ENUM('draft', 'active', 'inactive'),
        allowNull: false,
        defaultValue: 'draft',
      },
    },
    {
      sequelize,
      modelName: 'BaType',
      tableName: 'ba_type',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return BaType;
};
