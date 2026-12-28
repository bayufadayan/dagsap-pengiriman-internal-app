import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarRecord extends Model {
    static associate(models) {
      BarRecord.belongsTo(models.User, {
        foreignKey: 'auditor_id',
        as: 'auditor',
      });
      BarRecord.belongsTo(models.Location, {
        foreignKey: 'location_id',
        as: 'location',
      });
      BarRecord.belongsTo(models.BarType, {
        foreignKey: 'type_id',
        as: 'type',
      });
      BarRecord.hasMany(models.BarRecordSection, {
        foreignKey: 'record_id',
        as: 'sections',
      });
      BarRecord.hasMany(models.BarRecordResponse, {
        foreignKey: 'record_id',
        as: 'responses',
      });
      BarRecord.hasOne(models.BarRecordReview, {
        foreignKey: 'record_id',
        as: 'review',
      });
    }
  }
  BarRecord.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      type_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      auditor_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      location_id: {
        type: DataTypes.STRING(21),
        allowNull: true,
      },
      location_area: {
        type: DataTypes.ENUM('barat', 'timur'),
        allowNull: true,
      },
      start_visit_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      end_visit_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM(
          'DRAFT',
          'WAITING_RESPONSE',
          'WAITING_REVIEW',
          'WAITING_FINAL_SUBMIT',
          'COMPLETED'
        ),
        allowNull: false,
        defaultValue: 'DRAFT',
      },
      submitted_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      completed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      auditor_signature_url: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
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
