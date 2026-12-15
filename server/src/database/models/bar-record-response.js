import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarRecordResponse extends Model {
    static associate(models) {
      BarRecordResponse.belongsTo(models.BarRecord, {
        foreignKey: 'bar_record_id',
        as: 'record',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarRecordResponse.belongsTo(models.User, {
        foreignKey: 'pic_id',
        as: 'pic',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
      BarRecordResponse.hasMany(models.BarResponseSection, {
        foreignKey: 'bar_record_response_id',
        as: 'responseSections',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  BarRecordResponse.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      bar_record_id: { type: DataTypes.INTEGER, allowNull: false },
      pic_id: { type: DataTypes.STRING(21), allowNull: false },
      response: { type: DataTypes.TEXT, allowNull: true },
      status: {
        type: DataTypes.ENUM('pending', 'submitted'),
        allowNull: false,
        defaultValue: 'pending',
      },
      submitted_at: { type: DataTypes.DATE, allowNull: true },
    },
    {
      sequelize,
      modelName: 'BarRecordResponse',
      tableName: 'bar_record_response',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [{ unique: true, fields: ['bar_record_id', 'pic_id'] }],
    }
  );

  return BarRecordResponse;
};
