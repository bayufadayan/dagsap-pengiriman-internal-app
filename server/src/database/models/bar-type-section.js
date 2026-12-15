import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarTypeSection extends Model {
    static associate(models) {
      BarTypeSection.belongsTo(models.BarType, {
        foreignKey: 'bar_type_id',
        as: 'type',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarTypeSection.belongsTo(models.BarSection, {
        foreignKey: 'bar_section_id',
        as: 'section',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  BarTypeSection.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      bar_type_id: { type: DataTypes.INTEGER, allowNull: false },
      bar_section_id: { type: DataTypes.INTEGER, allowNull: false },
      sequence: { type: DataTypes.INTEGER, allowNull: false },
    },
    {
      sequelize,
      modelName: 'BarTypeSection',
      tableName: 'bar_type_section',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [{ unique: true, fields: ['bar_type_id', 'bar_section_id'] }],
    }
  );

  return BarTypeSection;
};
