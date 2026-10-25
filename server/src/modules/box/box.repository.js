import { Op } from 'sequelize';

import db from '#database/models/index';
import { BOXES_STATUS, TRIP_STATUS } from '#shared/constants/enum.constants';
import { getHistoryDateRange, getHistorySearch } from '#shared/utils/history-query';

const { Box } = db;

export const findBoxHistory = ({ locationId, incoming, page, limit, ...filters }) => {
  const where = {
    [incoming ? 'destination_location_id' : 'location_id']: locationId,
    status: BOXES_STATUS.COMPLETED,
  };
  if (filters.date_from || filters.date_to)
    where.completed_at = getHistoryDateRange(filters);
  if (filters.q) where[Op.and] = getHistorySearch(['Box.code', 'Box.name'], filters.q);

  return Box.findAndCountAll({
    where,
    attributes: [
      'id',
      'code',
      'name',
      'box_date',
      'status',
      'locked_at',
      'picked_up_at',
      'completed_at',
      'created_at',
      'updated_at',
    ],
    include: [
      { association: 'location', attributes: ['id', 'code', 'name'] },
      { association: 'destinationLocation', attributes: ['id', 'code', 'name'] },
      {
        association: 'driverTrip',
        attributes: [
          'id',
          'code',
          'status',
          'departed_at',
          'arrived_at',
          'completed_at',
          'created_at',
        ],
        required: false,
        where: { status: { [Op.ne]: TRIP_STATUS.CANCELLED } },
        include: [
          { association: 'driver', attributes: ['id', 'name', 'phone'] },
          { association: 'fromLocation', attributes: ['id', 'code', 'name'] },
          { association: 'toLocation', attributes: ['id', 'code', 'name'] },
        ],
      },
    ],
    order: [
      ['completed_at', 'DESC'],
      ['id', 'DESC'],
    ],
    limit,
    offset: (page - 1) * limit,
  });
};

export const findOpenPicLessBox = ({ locationId, boxDate, codePrefix, transaction }) => {
  return Box.findOne({
    where: {
      location_id: locationId,
      box_date: boxDate,
      status: BOXES_STATUS.OPEN,
      code: {
        [Op.like]: `${codePrefix}%`,
      },
    },
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const createPicLessBox = ({ code, name, locationId, boxDate, transaction }) => {
  return Box.create(
    {
      code,
      name,
      location_id: locationId,
      destination_location_id: null,
      box_date: boxDate,
      status: BOXES_STATUS.OPEN,
    },
    { transaction }
  );
};

export const findManualPickupBoxesByLocationId = ({ locationId, boxDate, status }) => {
  return Box.findAll({
    where: {
      location_id: locationId,
      box_date: boxDate,
      status,
      picked_up_at: null,
      '$driverTrip.id$': {
        [Op.is]: null,
      },
    },
    attributes: ['id', 'code', 'name', 'status', 'destination_location_id'],
    include: [
      {
        association: 'destinationLocation',
        attributes: ['id', 'code', 'name'],
        required: false,
      },
      {
        association: 'driverTrip',
        attributes: [],
        required: false,
      },
    ],
    order: [
      ['created_at', 'ASC'],
      ['id', 'ASC'],
    ],
  });
};

export const findManualPickupBoxesByLocations = ({
  standardLocationIds,
  picLessLocationIds,
}) => {
  const locationFilters = [];

  if (standardLocationIds.length > 0) {
    locationFilters.push({
      location_id: { [Op.in]: standardLocationIds },
      status: BOXES_STATUS.LOCKED,
    });
  }

  if (picLessLocationIds.length > 0) {
    locationFilters.push({
      location_id: { [Op.in]: picLessLocationIds },
      status: BOXES_STATUS.OPEN,
    });
  }

  if (locationFilters.length === 0) {
    return [];
  }

  return Box.findAll({
    where: {
      picked_up_at: null,
      [Op.or]: locationFilters,
      '$driverTrip.id$': { [Op.is]: null },
    },
    attributes: ['id', 'code', 'name', 'status', 'location_id', 'destination_location_id'],
    include: [
      {
        association: 'destinationLocation',
        attributes: ['id', 'code', 'name'],
        required: false,
      },
      {
        association: 'driverTrip',
        attributes: [],
        required: false,
      },
    ],
    order: [
      ['created_at', 'ASC'],
      ['id', 'ASC'],
    ],
  });
};

export const findBoxByIdForUpdate = (id, transaction) => {
  return Box.findByPk(id, {
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const completeBoxById = (id, completedAt, transaction) => {
  return Box.update(
    {
      status: BOXES_STATUS.COMPLETED,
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

export const findManageBoxesByLocationId = ({ locationId }) => {
  return Box.findAll({
    where: {
      location_id: locationId,
      status: {
        [Op.in]: [
          BOXES_STATUS.OPEN,
          BOXES_STATUS.LOCKED,
          BOXES_STATUS.ASSIGNED,
          BOXES_STATUS.PICKED_UP,
          BOXES_STATUS.ARRIVED,
          BOXES_STATUS.COMPLETED,
        ],
      },
    },
    attributes: [
      'id',
      'code',
      'name',
      'box_date',
      'status',
      'locked_at',
      'picked_up_at',
      'completed_at',
      'created_at',
      'updated_at',
    ],
    include: [
      {
        association: 'destinationLocation',
        attributes: ['id', 'code', 'name'],
        required: false,
      },
      {
        association: 'driverTrip',
        attributes: [
          'id',
          'code',
          'status',
          'departed_at',
          'arrived_at',
          'completed_at',
          'created_at',
        ],
        required: false,
        where: {
          status: {
            [Op.ne]: TRIP_STATUS.CANCELLED,
          },
        },
        include: [
          {
            association: 'driver',
            attributes: ['id', 'name', 'phone'],
            include: [
              {
                association: 'defaultLocation',
                attributes: ['id', 'name', 'code'],
              },
            ],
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
      },
    ],
    order: [['created_at', 'ASC']],
  });
};

export const findOpenForwardTargetBoxes = (locationId, sourceBoxId) => {
  return Box.findAll({
    where: {
      location_id: locationId,
      status: BOXES_STATUS.OPEN,
      id: { [Op.ne]: sourceBoxId },
    },
    attributes: ['id', 'code', 'name', 'status', 'destination_location_id'],
    include: [
      {
        association: 'destinationLocation',
        attributes: ['id', 'code', 'name'],
        required: false,
      },
    ],
    order: [
      ['created_at', 'ASC'],
      ['id', 'ASC'],
    ],
  });
};

export const findBoxShipmentContextById = (id) => {
  return Box.findByPk(id, {
    attributes: [
      'id',
      'code',
      'name',
      'status',
      'location_id',
      'destination_location_id',
      'box_date',
      'picked_up_at',
    ],

    include: [
      {
        association: 'location',
        attributes: ['id', 'code', 'name', 'operation_mode', 'is_active'],
      },

      {
        association: 'destinationLocation',
        attributes: ['id', 'code', 'name'],
      },

      {
        association: 'driverTrip',
        attributes: [
          'id',
          'status',
          'to_location_id',
          'driver_id',
          'kenek_id',
          'arrived_at',
        ],
        required: false,
      },
    ],
  });
};

export const createStandardBox = ({
  code,
  name,
  locationId,
  destinationLocationId,
  boxDate,
  transaction,
}) => {
  return Box.create(
    {
      code,
      name,
      location_id: locationId,
      destination_location_id: destinationLocationId,
      box_date: boxDate,
      status: BOXES_STATUS.OPEN,
    },
    {
      transaction,
    }
  );
};

export const updateBoxDetailsById = (id, { name, destinationLocationId }, transaction) => {
  const updateData = {};

  if (name !== undefined) {
    updateData.name = name;
  }

  if (destinationLocationId !== undefined) {
    updateData.destination_location_id = destinationLocationId;
  }

  return Box.update(updateData, {
    where: {
      id,
    },
    transaction,
  });
};

export const findBoxDetailsById = (id, transaction) => {
  return Box.findByPk(id, {
    attributes: ['id', 'code', 'name', 'destination_location_id', 'updated_at'],
    include: [
      {
        association: 'destinationLocation',
        attributes: ['id', 'code', 'name'],
        required: false,
      },
    ],
    transaction,
  });
};

export const lockBoxById = (id, lockedAt, transaction) => {
  return Box.update(
    {
      status: BOXES_STATUS.LOCKED,
      locked_at: lockedAt,
    },
    {
      where: {
        id,
        status: BOXES_STATUS.OPEN,
      },
      transaction,
    }
  );
};

export const unlockBoxById = (id, transaction) => {
  return Box.update(
    {
      status: BOXES_STATUS.OPEN,
      locked_at: null,
    },
    {
      where: {
        id,
        status: BOXES_STATUS.LOCKED,
      },
      transaction,
    }
  );
};

export const deleteBoxById = (id, transaction) => {
  return Box.destroy({
    where: {
      id,
      status: BOXES_STATUS.OPEN,
    },
    transaction,
  });
};

export const markBoxAssignedById = (id, transaction) => {
  return Box.update(
    {
      status: BOXES_STATUS.ASSIGNED,
    },
    {
      where: {
        id,
        status: BOXES_STATUS.LOCKED,
      },
      transaction,
    }
  );
};

export const markBoxLockedFromAssignedById = (id, transaction) => {
  return Box.update(
    {
      status: BOXES_STATUS.LOCKED,
    },
    {
      where: {
        id,
        status: BOXES_STATUS.ASSIGNED,
        picked_up_at: null,
      },
      transaction,
    }
  );
};

export const markBoxPickedUpById = (id, pickedUpAt, transaction) => {
  return Box.update(
    {
      status: BOXES_STATUS.PICKED_UP,
      picked_up_at: pickedUpAt,
    },
    {
      where: {
        id,
        status: BOXES_STATUS.ASSIGNED,
        picked_up_at: null,
      },
      transaction,
    }
  );
};

export const markBoxArrivedById = (id, transaction) => {
  return Box.update(
    {
      status: BOXES_STATUS.ARRIVED,
    },
    {
      where: {
        id,
        status: BOXES_STATUS.PICKED_UP,
      },
      transaction,
    }
  );
};
