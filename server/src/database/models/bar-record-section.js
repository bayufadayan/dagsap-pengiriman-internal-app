import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarRecordSection extends Model {
    static associate(models) {
      BarRecordSection.belongsTo(models.BarRecord, {
        foreignKey: 'record_id',
        as: 'record',
      });
      BarRecordSection.belongsTo(models.BarSection, {
        foreignKey: 'section_id',
        as: 'section',
      });
      BarRecordSection.belongsTo(models.BarRole, {
        foreignKey: 'response_role_id',
        as: 'responseRole',
      });
      BarRecordSection.belongsTo(models.BarRecordResponse, {
        foreignKey: 'response_id',
        as: 'response',
      });
    }
  }
  BarRecordSection.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      record_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      section_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      response_role_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      response_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      report: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      recommendation: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      sort_order: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'BarRecordSection',
      tableName: 'bar_record_section',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [{ unique: true, fields: ['record_id', 'section_id'] }],
    }
  );
  return BarRecordSection;
};
