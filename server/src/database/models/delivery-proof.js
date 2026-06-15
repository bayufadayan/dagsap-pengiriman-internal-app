'use strict';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class DeliveryProof extends Model {
    static associate(models) {
      DeliveryProof.belongsTo(models.Shipment, {
        foreignKey: 'shipment_id',
        as: 'shipment',
      });

      DeliveryProof.belongsTo(models.User, {
        foreignKey: 'uploaded_by_id',
        as: 'uploadedBy',
      });
    }
  }

  DeliveryProof.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      shipment_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      uploaded_by_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      proof_type: {
        type: DataTypes.ENUM('photo', 'signature', 'document', 'other'),
        allowNull: false,
        defaultValue: 'photo',
      },
      file_url: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'DeliveryProof',
      tableName: 'delivery_proofs',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return DeliveryProof;
};
