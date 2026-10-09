import { col, fn, Op } from 'sequelize';

import db from '#database/models/index';

const { BoxShipment } = db;

export const createBoxShipment = (data, transaction) => {
  return BoxShipment.create(
    {
      box_id: data.box_id,
      shipment_id: data.shipment_id,
      added_by_id: data.added_by_id,
      source: data.source,
    },
    { transaction }
  );
};

export const deleteBoxShipmentByShipmentAndBoxId = (shipmentId, boxId, transaction) => {
  return BoxShipment.destroy({
    where: {
      shipment_id: shipmentId,
      box_id: boxId,
    },
    transaction,
  });
};

export const findHistoryByShipmentId = (shipmentId) => {
  return BoxShipment.findAll({
    where: {
      shipment_id: shipmentId,
    },
    attributes: ['id', 'added_at', 'removed_at'],
    include: [
      {
        association: 'box',
        attributes: ['id', 'code', 'name', 'status'],
        include: [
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
            include: [
              {
                association: 'fromLocation',
                attributes: ['name'],
              },
              {
                association: 'toLocation',
                attributes: ['name'],
              },
              {
                association: 'driver',
                attributes: ['name'],
                include: [
                  {
                    association: 'defaultLocation',
                    attributes: ['name'],
                  },
                ],
              },
            ],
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

export const findActiveBoxShipmentForUpdate = (shipmentId, boxId, transaction) => {
  return BoxShipment.findOne({
    where: {
      shipment_id: shipmentId,
      box_id: boxId,
      removed_at: null,
    },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const findActiveByShipmentIdForUpdate = (shipmentId, transaction) => {
  return BoxShipment.findAll({
    where: {
      shipment_id: shipmentId,
      removed_at: null,
    },
    attributes: ['id', 'box_id', 'shipment_id'],
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const markBoxShipmentRemoved = (id, removedAt, transaction) => {
  return BoxShipment.update(
    {
      removed_at: removedAt,
    },
    {
      where: {
        id,
        removed_at: null,
      },
      transaction,
    }
  );
};

export const countActiveBoxShipmentsByBoxId = (boxId, transaction) => {
  return BoxShipment.count({
    where: {
      box_id: boxId,
      removed_at: null,
    },
    transaction,
  });
};

export const countShipmentsByBoxIds = (boxIds, activeOnly = true) => {
  if (boxIds.length === 0) {
    return [];
  }

  const where = {
    box_id: {
      [Op.in]: boxIds,
    },
  };

  if (activeOnly) {
    where.removed_at = null;
  }

  return BoxShipment.findAll({
    where,
    attributes: ['box_id', [fn('COUNT', col('id')), 'shipment_count']],
    group: ['box_id'],
    raw: true,
  });
};

export const findShipmentsByBoxId = (boxId, activeOnly = true) => {
  const where = {
    box_id: boxId,
  };

  if (activeOnly) {
    where.removed_at = null;
  }

  return BoxShipment.findAll({
    where,

    attributes: ['id', 'added_at', 'removed_at'],

    include: [
      {
        association: 'shipment',
        required: true,

        attributes: [
          'id',
          'code',
          'sender_id',
          'sender_name',
          'recipient_id',
          'recipient_name',
          'recipient_alias',
          'shipment_category',
          'status',
          'notes',
        ],

        include: [
          {
            association: 'originLocation',
            attributes: ['id', 'code', 'name'],
          },

          {
            association: 'destinationLocation',
            attributes: ['id', 'code', 'name'],
          },

          {
            association: 'items',
            attributes: ['id', 'position', 'item_name', 'quantity', 'img_item_url'],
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

export const findActiveShipmentsByBoxIds = (boxIds) => {
  if (boxIds.length === 0) return [];

  return BoxShipment.findAll({
    where: {
      box_id: {
        [Op.in]: boxIds,
      },
      removed_at: null,
    },

    attributes: ['box_id', 'added_at', 'removed_at'],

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
          'recipient_id',
          'recipient_name',
          'recipient_alias',
          'notes',
        ],

        include: [
          {
            association: 'originLocation',
            attributes: ['id', 'code', 'name'],
          },
          {
            association: 'destinationLocation',
            attributes: ['id', 'code', 'name'],
          },
          {
            association: 'items',
            attributes: ['id', 'position', 'item_name', 'quantity', 'img_item_url'],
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

export const findManualPickupShipmentStatesByBoxIds = (boxIds) => {
  if (boxIds.length === 0) {
    return [];
  }

  return BoxShipment.findAll({
    where: {
      box_id: {
        [Op.in]: boxIds,
      },
      removed_at: null,
    },
    attributes: ['box_id', 'shipment_id'],
    include: [
      {
        association: 'shipment',
        attributes: ['id', 'code', 'status', 'current_box_id'],
        required: true,
      },
    ],
    order: [
      ['box_id', 'ASC'],
      ['added_at', 'ASC'],
      ['id', 'ASC'],
    ],
  });
};

export const findActiveBoxShipmentsByBoxIdForUpdate = (boxId, transaction) => {
  return BoxShipment.findAll({
    where: {
      box_id: boxId,
      removed_at: null,
    },
    attributes: ['id', 'shipment_id'],
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const findActiveBoxShipmentsByBoxId = (boxId) => {
  return BoxShipment.findAll({
    where: {
      box_id: boxId,
      removed_at: null,
    },
    attributes: ['id', 'shipment_id'],
  });
};

export const deleteBoxShipmentById = (id, transaction) => {
  return BoxShipment.destroy({
    where: {
      id,
    },
    transaction,
  });
};

export const countBoxShipmentsByBoxId = (boxId, transaction) => {
  return BoxShipment.count({
    where: {
      box_id: boxId,
    },
    transaction,
  });
};

export const bulkCreateBoxShipments = (rows, transaction) => {
  return BoxShipment.bulkCreate(rows, {
    validate: true,
    transaction,
  });
};

export const findActiveBoxShipmentsByShipmentIdsForUpdate = (
  boxId,
  shipmentIds,
  transaction
) => {
  return BoxShipment.findAll({
    where: {
      box_id: boxId,
      shipment_id: {
        [Op.in]: shipmentIds,
      },
      removed_at: null,
    },
    attributes: ['id', 'shipment_id'],
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const deleteBoxShipmentsByShipmentIds = (boxId, shipmentIds, transaction) => {
  return BoxShipment.destroy({
    where: {
      box_id: boxId,
      shipment_id: {
        [Op.in]: shipmentIds,
      },
    },
    transaction,
  });
};

export const findByBoxIds = (boxIds) => {
  if (boxIds.length === 0) {
    return [];
  }

  return BoxShipment.findAll({
    where: {
      box_id: {
        [Op.in]: boxIds,
      },
    },

    attributes: ['id', 'box_id', 'shipment_id', 'added_at'],

    order: [
      ['box_id', 'ASC'],
      ['added_at', 'ASC'],
      ['id', 'ASC'],
    ],

    raw: true,
  });
};
