import db from '#database/models/index';

const { CodeSequence } = db;

export const getNextCodeNumber = async ({
  entityType,
  locationId,
  operationalDate,
  transaction,
}) => {
  const [sequence] = await CodeSequence.findOrCreate({
    where: {
      entity_type: entityType,
      location_id: locationId,
      sequence_date: operationalDate,
    },
    defaults: {
      last_number: 0,
    },
    transaction,
  });

  await sequence.increment('last_number', {
    by: 1,
    transaction,
  });

  await sequence.reload({ transaction });

  return sequence.last_number;
};
