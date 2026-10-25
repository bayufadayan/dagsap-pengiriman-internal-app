import { Op } from 'sequelize';

import db from '#database/models/index';
import { DRIVER_TRIP_TYPE, TRIP_STATUS } from '#shared/constants/enum.constants';
import { getHistoryDateRange, getHistorySearch } from '#shared/utils/history-query';
const { DriverTrip } = db;

export const findDriverTripHistory = ({ userId, page, limit, ...filters }) => {
  const where = {
    status: TRIP_STATUS.COMPLETED,
    trip_type: DRIVER_TRIP_TYPE.STANDARD,
    [Op.or]: [{ driver_id: userId }, { kenek_id: userId }],
  };
  if (filters.date_from || filters.date_to)
    where.completed_at = getHistoryDateRange(filters);
  if (filters.q)
    where[Op.and] = getHistorySearch(
      ['DriverTrip.code', 'box.code', 'box.name'],
      filters.q
    );

  return DriverTrip.findAndCountAll({
    where,
    attributes: [
      'id',
      'code',
      'trip_type',
      'status',
      'driver_id',
      'kenek_id',
      'departed_at',
      'arrived_at',
      'completed_at',
    ],
    include: [
      {
        association: 'box',
        required: true,
        attributes: ['id', 'code', 'name', 'status', 'box_date'],
        include: [
          { association: 'location', attributes: ['id', 'code', 'name'] },
          { association: 'destinationLocation', attributes: ['id', 'code', 'name'] },
        ],
      },
      { association: 'driver', attributes: ['id', 'name'] },
      { association: 'kenek', attributes: ['id', 'name'] },
    ],
    order: [
      ['completed_at', 'DESC'],
      ['id', 'DESC'],
    ],
    limit,
    offset: (page - 1) * limit,
  });
};

export const findDriverTripById = (id) => {
  return DriverTrip.findByPk(id);
};

export const findDriverTripByIdForUpdate = (id, transaction) => {
  return DriverTrip.findByPk(id, {
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const markDriverTripDepartedById = (id, departedAt, transaction) => {
  return DriverTrip.update(
    {
      status: TRIP_STATUS.DEPARTED,
      departed_at: departedAt,
    },
    {
      where: {
        id,
        status: TRIP_STATUS.ASSIGNED,
        departed_at: null,
      },
      transaction,
    }
  );
};

export const markDriverTripArrivedById = (id, arrivedAt, transaction) => {
  return DriverTrip.update(
    {
      arrived_at: arrivedAt,
    },
    {
      where: {
        id,
        status: TRIP_STATUS.DEPARTED,
        arrived_at: null,
      },
      transaction,
    }
  );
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

export const findCompletedIncomingByLocationId = ({ locationId }) => {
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

export const findDriverTripByBoxIdForUpdate = (boxId, transaction) => {
  return DriverTrip.findOne({
    where: {
      box_id: boxId,
    },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const findActiveTripByCrewMemberId = (userId, transaction) => {
  const options = {
    where: {
      [Op.or]: [{ driver_id: userId }, { kenek_id: userId }],

      status: {
        [Op.in]: [TRIP_STATUS.ASSIGNED, TRIP_STATUS.DEPARTED],
      },
    },

    attributes: ['id', 'code', 'status'],

    transaction,
  };

  if (transaction) {
    options.lock = transaction.LOCK.UPDATE;
  }

  return DriverTrip.findOne(options);
};

export const createAssignedDriverTrip = (data, transaction) => {
  return DriverTrip.create(
    {
      code: data.code,

      driver_id: data.driver_id,
      kenek_id: data.kenek_id,

      box_id: data.box_id,

      from_location_id: data.from_location_id,
      to_location_id: data.to_location_id,

      status: TRIP_STATUS.ASSIGNED,
    },
    {
      transaction,
    }
  );
};

export const createExecutiveDepartedDriverTrip = (data, transaction) => {
  return DriverTrip.create(
    {
      code: data.code,
      trip_type: DRIVER_TRIP_TYPE.EXECUTIVE,
      driver_id: data.driver_id,
      kenek_id: null,
      box_id: null,
      from_location_id: data.from_location_id,
      to_location_id: data.to_location_id,
      status: TRIP_STATUS.DEPARTED,
      departed_at: data.departed_at,
      arrived_at: null,
      completed_at: null,
      notes: data.notes,
    },
    { transaction }
  );
};

export const deleteAssignedDriverTripById = (id, transaction) => {
  return DriverTrip.destroy({
    where: {
      id,
      status: TRIP_STATUS.ASSIGNED,
    },
    transaction,
  });
};

export const findAssignedByDriverUserId = (userId) => {
  return DriverTrip.findAll({
    where: {
      [Op.or]: [{ driver_id: userId }, { kenek_id: userId }],
      status: TRIP_STATUS.ASSIGNED,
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
        attributes: ['id', 'name'],
      },
      {
        association: 'kenek',
        attributes: ['id', 'name'],
        required: false,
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

    order: [['created_at', 'ASC']],
  });
};

export const findCarryingByDriverUserId = (userId) => {
  return DriverTrip.findAll({
    where: {
      [Op.or]: [{ driver_id: userId }, { kenek_id: userId }],

      status: TRIP_STATUS.DEPARTED,
      arrived_at: null,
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
        attributes: ['id', 'name'],
      },
      {
        association: 'kenek',
        attributes: ['id', 'name'],
        required: false,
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

    order: [['departed_at', 'ASC']],
  });
};

export const findRecentCompletedByDriverUserId = (userId, limit = 6) => {
  return DriverTrip.findAll({
    where: {
      [Op.or]: [{ driver_id: userId }, { kenek_id: userId }],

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
        required: true,
      },
      {
        association: 'driver',
        attributes: ['id', 'name'],
      },
      {
        association: 'kenek',
        attributes: ['id', 'name'],
        required: false,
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

    limit,
  });
};

export const countCompletedByDriverUserId = (userId) => {
  return DriverTrip.count({
    where: {
      [Op.or]: [{ driver_id: userId }, { kenek_id: userId }],
      status: TRIP_STATUS.COMPLETED,
    },
  });
};
