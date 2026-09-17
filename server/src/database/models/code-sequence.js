'use strict';
import { Model } from 'sequelize';

import { CODE_SEQUENCE_TYPE } from '#shared/constants/enum.constants';

export default (sequelize, DataTypes) => {
  class CodeSequence extends Model {}

  CodeSequence.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      entity_type: {
        type: DataTypes.STRING(30),
        allowNull: false,
        validate: {
          isIn: [Object.values(CODE_SEQUENCE_TYPE)],
        },
      },
      location_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },
      sequence_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      last_number: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        validate: {
          min: 0,
        },
      },
    },
    {
      sequelize,
      modelName: 'CodeSequence',
      tableName: 'code_sequences',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [
        {
          fields: ['entity_type', 'location_id', 'sequence_date'],
          unique: true,
          name: 'code_sequences_entity_location_date_unique',
        },
      ],
    }
  );

  return CodeSequence;
};
