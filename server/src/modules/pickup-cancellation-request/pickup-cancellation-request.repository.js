import db from '#database/models/index';
import { PICKUP_CANCELLATION_STATUS } from '#shared/constants/enum.constants';

const { PickupCancellationRequest } = db;

export const findPendingByDriverTripId = (driverTripId, transaction) => {
  const options = {
    where: {
      driver_trip_id: driverTripId,
      status: PICKUP_CANCELLATION_STATUS.PENDING,
    },
    attributes: ['id'],
    transaction,
  };

  if (transaction) {
    options.lock = transaction.LOCK.UPDATE;
  }

  return PickupCancellationRequest.findOne(options);
};

export const findPendingByOriginLocationId = (locationId) => {
  return PickupCancellationRequest.findAll({
    where: {
      origin_location_id: locationId,
      status: PICKUP_CANCELLATION_STATUS.PENDING,
    },

    attributes: ['id', 'trip_code', 'reason', 'status', 'requested_at'],

    include: [
      {
        association: 'driver',
        attributes: ['id', 'name'],
      },

      {
        association: 'driverTrip',
        attributes: ['id', 'code', 'status'],
        required: false,

        include: [
          {
            association: 'toLocation',
            attributes: ['id', 'code', 'name'],
          },
        ],
      },

      {
        association: 'box',
        attributes: ['id', 'code', 'name'],

        include: [
          {
            association: 'destinationLocation',
            attributes: ['id', 'code', 'name'],
          },
        ],
      },
    ],

    order: [
      ['requested_at', 'DESC'],
      ['id', 'DESC'],
    ],
  });
};
