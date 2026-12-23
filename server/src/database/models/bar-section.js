import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarSection extends Model {
    static associate(models) {
      BarSection.hasMany(models.BarTypeSection, {
        foreignKey: 'section_id',
        as: 'typeSections',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  BarSection.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: 'BarSection',
      tableName: 'bar_section',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return BarSection;
};
