import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarRecordResponse extends Model {
    static associate(models) {
      BarRecordResponse.belongsTo(models.BarRecord, {
        foreignKey: 'record_id',
        as: 'record',
      });
      BarRecordResponse.belongsTo(models.User, {
        foreignKey: 'user_id',
        as: 'user',
      });
      BarRecordResponse.hasMany(models.BarRecordSection, {
        foreignKey: 'response_id',
        as: 'sections',
      });
    }
  }
  BarRecordResponse.init(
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
      user_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      response: {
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
      modelName: 'BarRecordResponse',
      tableName: 'bar_record_response',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [{ unique: true, fields: ['record_id', 'user_id'] }],
    }
  );
  return BarRecordResponse;
};
