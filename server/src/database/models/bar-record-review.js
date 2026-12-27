import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarRecordReview extends Model {
    static associate(models) {
      BarRecordReview.belongsTo(models.BarRecord, {
        foreignKey: 'record_id',
        as: 'record',
      });
      BarRecordReview.belongsTo(models.User, {
        foreignKey: 'reviewer_id',
        as: 'reviewer',
      });
    }
  }
  BarRecordReview.init(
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
        unique: true,
      },
      reviewer_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      review: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      submitted_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      signature_url: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'BarRecordReview',
      tableName: 'bar_record_review',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );
  return BarRecordReview;
};
