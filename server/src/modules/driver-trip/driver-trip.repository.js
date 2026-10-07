import { Op } from 'sequelize';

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

export const findActiveIncomingByLocationId = (locationId) => {
  return DriverTrip.findAll({
    where: {
      to_location_id: locationId,
      status: TRIP_STATUS.DEPARTED,
    },
    attributes: [
      'id',
      'code',
      'status',
      'departed_at',
      'arrived_at',
      'completed_at',
      'created_at',
    ],
    include: [
      {
        association: 'box',
        attributes: ['id', 'code', 'name', 'box_date', 'status'],
        required: true,
      },
      {
        association: 'driver',
        attributes: ['id', 'name', 'phone'],
      },
      {
        association: 'fromLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'toLocation',
        attributes: ['id', 'code', 'name'],
      },
    ],
    order: [['departed_at', 'DESC']],
  });
};

export const findCompletedIncomingByLocationId = ({ locationId, operationalDate }) => {
  return DriverTrip.findAll({
    where: {
      to_location_id: locationId,
      status: TRIP_STATUS.COMPLETED,
    },
    attributes: [
      'id',
      'code',
      'status',
      'departed_at',
      'arrived_at',
      'completed_at',
      'created_at',
    ],
    include: [
      {
        association: 'box',
        attributes: ['id', 'code', 'name', 'box_date', 'status'],
        where: {
          box_date: operationalDate,
        },
        required: true,
      },
      {
        association: 'driver',
        attributes: ['id', 'name', 'phone'],
      },
      {
        association: 'fromLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'toLocation',
        attributes: ['id', 'code', 'name'],
      },
    ],
    order: [['completed_at', 'DESC']],
  });
};

export const findActiveTripsByDriverIds = (driverIds) => {
  if (driverIds.length === 0) {
    return [];
  }

  return DriverTrip.findAll({
    where: {
      driver_id: {
        [Op.in]: driverIds,
      },

      status: {
        [Op.in]: [TRIP_STATUS.ASSIGNED, TRIP_STATUS.DEPARTED],
      },
    },

    attributes: [
      'id',
      'code',
      'driver_id',
      'status',
      'departed_at',
      'arrived_at',
      'completed_at',
      'created_at',
    ],

    include: [
      {
        association: 'box',
        attributes: ['id', 'code', 'name', 'box_date', 'status'],
        required: true,
      },

      {
        association: 'fromLocation',
        attributes: ['id', 'code', 'name'],
      },

      {
        association: 'toLocation',
        attributes: ['id', 'code', 'name'],
      },
    ],

    order: [
      ['created_at', 'ASC'],
      ['id', 'ASC'],
    ],
  });
};

export const findDriverTripByBoxId = (boxId, transaction) => {
  return DriverTrip.findOne({
    where: {
      box_id: boxId,
    },
    attributes: ['id', 'code', 'status'],
    transaction,
  });
};
