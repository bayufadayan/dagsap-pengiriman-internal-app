import { UniqueConstraintError } from 'sequelize';

import { CODE_SEQUENCE_TYPE } from '#constants/enums.constants';
import db from '#database/models/index';

const { CodeSequence } = db;
const validSequenceTypes = new Set(Object.values(CODE_SEQUENCE_TYPE));
const MAX_INITIALIZATION_RETRIES = 3;

const incrementExistingSequence = async (where, transaction) => {
  const lockedSequence = await CodeSequence.findOne({
    where,
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (!lockedSequence) {
    return null;
  }

  const nextNumber = Number(lockedSequence.last_number) + 1;

  await lockedSequence.update(
    {
      last_number: nextNumber,
    },
    { transaction }
  );

  return nextNumber;
};

export const getNextCodeSequence = async ({
  entityType,
  locationId,
  sequenceDate,
  transaction,
}) => {
  if (!transaction) {
    throw new TypeError('Transaction wajib disediakan untuk mengambil sequence kode');
  }

  if (!validSequenceTypes.has(entityType)) {
    throw new TypeError('Entity type sequence kode tidak valid');
  }

  if (!locationId || !sequenceDate) {
    throw new TypeError('Location dan tanggal sequence kode wajib disediakan');
  }

  const where = {
    entity_type: entityType,
    location_id: locationId,
    sequence_date: sequenceDate,
  };

  const existingSequence = await CodeSequence.findOne({
    where,
    attributes: ['id'],
    transaction,
  });

  if (existingSequence) {
    const nextNumber = await incrementExistingSequence(where, transaction);
    if (nextNumber !== null) {
      return nextNumber;
    }
  }

  for (let attempt = 1; attempt <= MAX_INITIALIZATION_RETRIES; attempt += 1) {
    try {
      await CodeSequence.create(
        {
          ...where,
          last_number: 1,
        },
        { transaction }
      );

      return 1;
    } catch (error) {
      if (!(error instanceof UniqueConstraintError)) {
        throw error;
      }

      const nextNumber = await incrementExistingSequence(where, transaction);
      if (nextNumber !== null) {
        return nextNumber;
      }

      if (attempt === MAX_INITIALIZATION_RETRIES) {
        throw error;
      }
    }
  }
};
