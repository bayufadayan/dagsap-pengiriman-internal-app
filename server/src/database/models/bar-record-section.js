import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarRecordSection extends Model {
    static associate(models) {
      BarRecordSection.belongsTo(models.BarRecord, {
        foreignKey: 'bar_record_id',
        as: 'record',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarRecordSection.belongsTo(models.BarSection, {
        foreignKey: 'bar_section_id',
        as: 'section',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarRecordSection.hasOne(models.BarResponseSection, {
        foreignKey: 'bar_record_section_id',
        as: 'responseSection',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  BarRecordSection.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      bar_record_id: { type: DataTypes.INTEGER, allowNull: false },
      bar_section_id: { type: DataTypes.INTEGER, allowNull: false },
      report: { type: DataTypes.TEXT, allowNull: true },
      recommendation: { type: DataTypes.TEXT, allowNull: true },
    },
    {
      sequelize,
      modelName: 'BarRecordSection',
      tableName: 'bar_record_section',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [{ unique: true, fields: ['bar_record_id', 'bar_section_id'] }],
    }
  );

  return BarRecordSection;
};
