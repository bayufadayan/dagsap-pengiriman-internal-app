import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarTypeSection extends Model {
    static associate(models) {
      BarTypeSection.belongsTo(models.BarType, {
        foreignKey: 'type_id',
        as: 'type',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarTypeSection.belongsTo(models.BarSection, {
        foreignKey: 'section_id',
        as: 'section',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarTypeSection.belongsTo(models.BarRole, {
        foreignKey: 'response_role_id',
        as: 'responseRole',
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
      type_id: {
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
      sort_order: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'BarTypeSection',
      tableName: 'bar_type_section',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [
        { unique: true, fields: ['type_id', 'section_id'] },
        { unique: true, fields: ['type_id', 'sort_order'] },
      ],
    }
  );

  return BarTypeSection;
};
