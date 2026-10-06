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
