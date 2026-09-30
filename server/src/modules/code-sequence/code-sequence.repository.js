import db from '#database/models/index';
import { CODE_SEQUENCE_TYPE } from '#shared/constants/enum.constants';

const { CodeSequence } = db;

export const getNextShipmentNumber = async (
  locationId,
  operationalDate,
  transaction
) => {
  const [sequence] = await CodeSequence.findOrCreate({
    where: {
      entity_type: CODE_SEQUENCE_TYPE.SHIPMENT,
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
