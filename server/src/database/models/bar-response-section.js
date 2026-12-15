import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarResponseSection extends Model {
    static associate(models) {
      BarResponseSection.belongsTo(models.BarRecordResponse, {
        foreignKey: 'bar_record_response_id',
        as: 'recordResponse',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarResponseSection.belongsTo(models.BarRecordSection, {
        foreignKey: 'bar_record_section_id',
        as: 'recordSection',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  BarResponseSection.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      bar_record_response_id: { type: DataTypes.INTEGER, allowNull: false },
      bar_record_section_id: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    },
    {
      sequelize,
      modelName: 'BarResponseSection',
      tableName: 'bar_response_section',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return BarResponseSection;
};
