'use strict';
import { RECIPIENT_STATUS } from '#constants/enums.constants';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class Recipient extends Model {
    static associate(models) {
      Recipient.belongsTo(models.Route, {
        foreignKey: 'route_id',
        as: 'route',
      });
    }
  }

  Recipient.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      route_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
        comment: 'Nama penerima, bisa dari daftar user di lokasi tersebut',
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Ruangan / informasi tambahan penerima',
      },
      status: {
        type: DataTypes.ENUM(...Object.values(RECIPIENT_STATUS)),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      received_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'ShipmentRecipient',
      tableName: 'shipment_recipients',
      timestamps: true,
      underscored: true,
    }
  );

  return Recipient;
};
