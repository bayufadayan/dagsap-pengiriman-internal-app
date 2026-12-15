import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarRecord extends Model {
    static associate(models) {
      BarRecord.belongsTo(models.User, {
        foreignKey: 'auditor_id',
        as: 'auditor',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarRecord.belongsTo(models.Location, {
        foreignKey: 'branch_id',
        as: 'branch',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarRecord.belongsTo(models.BarType, {
        foreignKey: 'bar_type_id',
        as: 'type',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarRecord.belongsTo(models.BarStage, {
        foreignKey: 'current_stage_id',
        as: 'currentStage',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarRecord.hasMany(models.BarRecordSection, {
        foreignKey: 'bar_record_id',
        as: 'recordSections',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarRecord.hasMany(models.BarRecordResponse, {
        foreignKey: 'bar_record_id',
        as: 'recordResponses',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarRecord.hasOne(models.BarFinalReview, {
        foreignKey: 'bar_record_id',
        as: 'finalReview',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarRecord.hasMany(models.BarRecordStage, {
        foreignKey: 'bar_record_id',
        as: 'recordStages',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  BarRecord.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      record_number: { type: DataTypes.STRING(20), allowNull: true, unique: true },
      auditor_id: { type: DataTypes.STRING(21), allowNull: false },
      branch_id: { type: DataTypes.STRING(21), allowNull: true },
      visit_start_date: { type: DataTypes.DATEONLY, allowNull: true },
      visit_end_date: { type: DataTypes.DATEONLY, allowNull: true },
      bar_type_id: { type: DataTypes.INTEGER, allowNull: true },
      current_stage_id: { type: DataTypes.INTEGER, allowNull: true },
      status: {
        type: DataTypes.ENUM('draft', 'in_progress', 'completed'),
        allowNull: false,
        defaultValue: 'draft',
      },
      submitted_at: { type: DataTypes.DATE, allowNull: true },
      completed_at: { type: DataTypes.DATE, allowNull: true },
    },
    {
      sequelize,
      modelName: 'BarRecord',
      tableName: 'bar_record',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return BarRecord;
};
