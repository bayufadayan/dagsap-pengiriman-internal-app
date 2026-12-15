import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarStage extends Model {
    static associate(models) {
      BarStage.hasMany(models.BarRecord, {
        foreignKey: 'current_stage_id',
        as: 'records',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarStage.hasMany(models.BarRecordStage, {
        foreignKey: 'bar_stage_id',
        as: 'recordStages',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  BarStage.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      code: { type: DataTypes.STRING(50), allowNull: false, unique: true },
      name: { type: DataTypes.STRING(100), allowNull: false },
      sequence: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    },
    {
      sequelize,
      modelName: 'BarStage',
      tableName: 'bar_stage',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return BarStage;
};
