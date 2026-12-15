import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarSection extends Model {
    static associate(models) {
      BarSection.belongsTo(models.BarRole, {
        foreignKey: 'bar_role_id',
        as: 'role',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarSection.hasMany(models.BarTypeSection, {
        foreignKey: 'bar_section_id',
        as: 'typeSections',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarSection.hasMany(models.BarRecordSection, {
        foreignKey: 'bar_section_id',
        as: 'recordSections',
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
      name: { type: DataTypes.STRING(100), allowNull: false },
      bar_role_id: { type: DataTypes.INTEGER, allowNull: false },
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
