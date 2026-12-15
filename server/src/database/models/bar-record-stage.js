import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarRecordStage extends Model {
    static associate(models) {
      BarRecordStage.belongsTo(models.BarRecord, {
        foreignKey: 'bar_record_id',
        as: 'record',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarRecordStage.belongsTo(models.BarStage, {
        foreignKey: 'bar_stage_id',
        as: 'stage',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  BarRecordStage.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      bar_record_id: { type: DataTypes.INTEGER, allowNull: false },
      bar_stage_id: { type: DataTypes.INTEGER, allowNull: false },
      status: {
        type: DataTypes.ENUM('waiting', 'in_progress', 'completed'),
        allowNull: false,
        defaultValue: 'waiting',
      },
      started_at: { type: DataTypes.DATE, allowNull: true },
      completed_at: { type: DataTypes.DATE, allowNull: true },
    },
    {
      sequelize,
      modelName: 'BarRecordStage',
      tableName: 'bar_record_stage',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [{ unique: true, fields: ['bar_record_id', 'bar_stage_id'] }],
    }
  );

  return BarRecordStage;
};
