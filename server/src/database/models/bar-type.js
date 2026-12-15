import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarType extends Model {
    static associate(models) {
      BarType.hasMany(models.BarTypeSection, {
        foreignKey: 'bar_type_id',
        as: 'typeSections',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarType.hasMany(models.BarRecord, {
        foreignKey: 'bar_type_id',
        as: 'records',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  BarType.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      name: { type: DataTypes.STRING(100), allowNull: false },
    },
    {
      sequelize,
      modelName: 'BarType',
      tableName: 'bar_type',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return BarType;
};
