import db from '#database/models/index';
import { TRIP_STATUS } from '#shared/constants/enum.constants';
const { DriverTrip } = db;

export const findDriverTripByIdForUpdate = (id, transaction) => {
  return DriverTrip.findByPk(id, {
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const completeDriverTripById = (id, completedAt, transaction) => {
  return DriverTrip.update(
    {
      status: TRIP_STATUS.COMPLETED,
      completed_at: completedAt,
    },
    {
      where: {
        id,
      },
      transaction,
    }
  );
};
