import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class BarRecordEmail extends Model {
    static associate(models) {
      BarRecordEmail.belongsTo(models.BarRecord, {
        foreignKey: 'record_id',
        as: 'record',
      });
      BarRecordEmail.belongsTo(models.User, {
        foreignKey: 'sender_id',
        as: 'sender',
      });
    }
  }

  BarRecordEmail.init(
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
      sender_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      recipients: {
        type: DataTypes.JSON,
        allowNull: false,
      },
      cc_recipients: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      subject: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      body_html: {
        type: DataTypes.TEXT('medium'),
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('PENDING', 'SENT', 'FAILED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      sent_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'BarRecordEmail',
      tableName: 'bar_record_email',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );
  return BarRecordEmail;
};
