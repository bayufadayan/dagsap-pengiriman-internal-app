import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarFinalReview extends Model {
    static associate(models) {
      BarFinalReview.belongsTo(models.BarRecord, {
        foreignKey: 'bar_record_id',
        as: 'record',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarFinalReview.belongsTo(models.User, {
        foreignKey: 'pic_auditor_id',
        as: 'picAuditor',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  BarFinalReview.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      bar_record_id: { type: DataTypes.INTEGER, allowNull: false, unique: true },
      pic_auditor_id: { type: DataTypes.STRING(21), allowNull: false },
      response: { type: DataTypes.TEXT, allowNull: true },
      status: {
        type: DataTypes.ENUM('pending', 'approved'),
        allowNull: false,
        defaultValue: 'pending',
      },
      reviewed_at: { type: DataTypes.DATE, allowNull: true },
    },
    {
      sequelize,
      modelName: 'BarFinalReview',
      tableName: 'bar_final_review',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return BarFinalReview;
};
