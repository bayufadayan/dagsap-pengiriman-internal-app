import { Op } from 'sequelize';

import db from '#database/models/index';
import { COURIER_BAG_STATUS } from '#shared/constants/enum.constants';
import { getHistoryDateRange, getHistorySearch } from '#shared/utils/history-query';

const { CourierBag } = db;

export const findCourierHistory = async ({ courierId, page, limit, ...filters }) => {
  const where = { courier_id: courierId, status: COURIER_BAG_STATUS.DELIVERED };
  if (filters.date_from || filters.date_to)
    where.delivered_at = getHistoryDateRange(filters);
  if (filters.q)
    where[Op.and] = getHistorySearch(
      ['shipment.code', 'shipment.recipient_name'],
      filters.q
    );
  const shipmentInclude = { association: 'shipment', required: true, attributes: [] };
  const [count, pageRows] = await Promise.all([
    CourierBag.count({ where, include: [shipmentInclude] }),
    CourierBag.findAll({
      where,
      attributes: ['id'],
      include: [shipmentInclude],
      order: [
        ['delivered_at', 'DESC'],
        ['id', 'DESC'],
      ],
      limit,
      offset: (page - 1) * limit,
    }),
  ]);
  if (pageRows.length === 0) return { count, rows: [] };
  const rows = await CourierBag.findAll({
    where: {
      id: { [Op.in]: pageRows.map((row) => row.id) },
      courier_id: courierId,
      status: COURIER_BAG_STATUS.DELIVERED,
    },
    include: [
      {
        association: 'shipment',
        required: true,
        attributes: [
          'id',
          'code',
          'shipment_category',
          'status',
          'sender_id',
          'sender_name',
          'sender_phone',
          'recipient_id',
          'recipient_name',
          'recipient_alias',
          'recipient_phone',
          'notes',
        ],
        include: [
          { association: 'destinationLocation', attributes: ['id', 'code', 'name'] },
          {
            association: 'items',
            attributes: [
              'id',
              'position',
              'item_name',
              'quantity',
              'description',
              'img_item_url',
            ],
            separate: true,
            order: [['position', 'ASC']],
          },
        ],
      },
    ],
    order: [
      ['delivered_at', 'DESC'],
      ['id', 'DESC'],
    ],
  });
  return { count, rows };
};

export const findActiveByShipmentIdsForUpdate = (shipmentIds, transaction) => {
  return CourierBag.findAll({
    where: {
      shipment_id: {
        [Op.in]: shipmentIds,
      },
      removed_at: null,
    },

    attributes: [
      'id',
      'courier_id',
      'shipment_id',
      'status',
      'accepted_at',
      'delivering_at',
    ],

    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const findActiveByShipmentIds = (shipmentIds) => {
  if (shipmentIds.length === 0) {
    return [];
  }

  return CourierBag.findAll({
    where: {
      shipment_id: {
        [Op.in]: shipmentIds,
      },
      removed_at: null,
    },
    attributes: ['id', 'courier_id', 'shipment_id', 'status'],
  });
};

export const findCourierDashboardRows = ({ courierId, startOfDay, endOfDay }) => {
  return CourierBag.findAll({
    where: {
      courier_id: courierId,
      [Op.or]: [
        {
          status: {
            [Op.in]: [
              COURIER_BAG_STATUS.ASSIGNED,
              COURIER_BAG_STATUS.ACCEPTED,
              COURIER_BAG_STATUS.DELIVERING,
            ],
          },
          removed_at: null,
        },
        {
          status: COURIER_BAG_STATUS.DELIVERED,
          delivered_at: {
            [Op.gte]: startOfDay,
            [Op.lt]: endOfDay,
          },
        },
      ],
    },
    attributes: [
      'id',
      'courier_id',
      'shipment_id',
      'status',
      'accepted_at',
      'delivering_at',
      'delivered_at',
      'added_at',
      'removed_at',
    ],
    include: [
      {
        association: 'shipment',
        required: true,
        attributes: [
          'id',
          'code',
          'shipment_category',
          'sender_id',
          'sender_name',
          'sender_phone',
          'recipient_id',
          'recipient_name',
          'recipient_alias',
          'recipient_phone',
          'destination_location_id',
          'status',
          'notes',
          'created_at',
        ],
        include: [
          {
            association: 'destinationLocation',
            attributes: ['id', 'code', 'name'],
          },
          {
            association: 'items',
            attributes: [
              'id',
              'position',
              'item_name',
              'quantity',
              'description',
              'img_item_url',
            ],
            separate: true,
            order: [['position', 'ASC']],
          },
        ],
      },
    ],
    order: [
      ['added_at', 'ASC'],
      ['id', 'ASC'],
    ],
  });
};

export const bulkAssignShipmentsToCourier = (rows, transaction) => {
  return CourierBag.bulkCreate(
    rows.map((row) => ({
      courier_id: row.courier_id,
      shipment_id: row.shipment_id,
      status: COURIER_BAG_STATUS.ASSIGNED,
    })),
    {
      transaction,
    }
  );
};

export const bulkAcceptShipmentsByCourier = (
  courierId,
  shipmentIds,
  acceptedAt,
  transaction
) => {
  return CourierBag.bulkCreate(
    shipmentIds.map((shipmentId) => ({
      courier_id: courierId,
      shipment_id: shipmentId,
      status: COURIER_BAG_STATUS.DELIVERING,
      accepted_at: acceptedAt,
      delivering_at: acceptedAt,
    })),
    {
      transaction,
    }
  );
};

export const cancelActiveByShipmentId = (shipmentId, cancelledAt, transaction) => {
  return CourierBag.update(
    {
      status: COURIER_BAG_STATUS.CANCELLED,
      cancelled_at: cancelledAt,
      removed_at: cancelledAt,
    },
    {
      where: {
        shipment_id: shipmentId,
        removed_at: null,
      },
      transaction,
    }
  );
};

export const acceptAssignedShipment = (
  id,
  courierId,
  shipmentId,
  acceptedAt,
  transaction
) => {
  return CourierBag.update(
    {
      status: COURIER_BAG_STATUS.DELIVERING,
      accepted_at: acceptedAt,
      delivering_at: acceptedAt,
    },
    {
      where: {
        id,
        courier_id: courierId,
        shipment_id: shipmentId,
        status: COURIER_BAG_STATUS.ASSIGNED,
        removed_at: null,
      },
      transaction,
    }
  );
};

export const completeDeliveringShipment = (
  id,
  courierId,
  shipmentId,
  deliveredAt,
  transaction
) => {
  return CourierBag.update(
    {
      status: COURIER_BAG_STATUS.DELIVERED,
      delivered_at: deliveredAt,
      removed_at: deliveredAt,
    },
    {
      where: {
        id,
        courier_id: courierId,
        shipment_id: shipmentId,
        status: COURIER_BAG_STATUS.DELIVERING,
        removed_at: null,
      },
      transaction,
    }
  );
};
