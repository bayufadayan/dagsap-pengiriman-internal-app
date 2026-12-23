'use strict';

import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class AdminDeliveryProofReview extends Model {
    static associate(models) {
      AdminDeliveryProofReview.belongsTo(models.DeliveryProof, {
        foreignKey: 'delivery_proof_id',
        as: 'proof',
      });
      AdminDeliveryProofReview.belongsTo(models.DeliveryProof, {
        foreignKey: 'replacement_proof_id',
        as: 'replacementProof',
      });
      AdminDeliveryProofReview.belongsTo(models.User, {
        foreignKey: 'reviewed_by_id',
        as: 'reviewedBy',
      });
    }
  }

  AdminDeliveryProofReview.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      delivery_proof_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },
      reviewed_by_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      decision: {
        type: DataTypes.ENUM('approved', 'rejected', 'replaced'),
        allowNull: false,
      },
      reason: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      replacement_proof_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'AdminDeliveryProofReview',
      tableName: 'admin_delivery_proof_reviews',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: false,
    }
  );

  return AdminDeliveryProofReview;
};
