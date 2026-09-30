import { Op } from 'sequelize';

import db from '#database/models/index';

const { Shipment, ShipmentTracking } = db;

export const findLatestTwoByShipmentIds = async (shipmentIds) => {
  if (shipmentIds.length === 0) return {};

  const shipments = await Shipment.findAll({
    attributes: ['id'],
    where: {
      id: { [Op.in]: shipmentIds },
    },
    include: [
      {
        association: 'trackingLogs',
        attributes: [
          'id',
          'shipment_id',
          'event_type',
          'title',
          'description',
          'created_at',
        ],
        separate: true,
        limit: 2,
        order: [
          ['created_at', 'DESC'],
          ['id', 'DESC'],
        ],
      },
    ],
  });

  return Object.fromEntries(
    shipments.map((shipment) => [
      shipment.id,
      shipment.trackingLogs
        .map((event) => ({
          id: event.id,
          event_type: event.event_type,
          title: event.title,
          description: event.description,
          occurred_at: event.created_at,
        }))
        .reverse(),
    ])
  );
};

export const createShipmentTracking = (data, transaction) => {
  return ShipmentTracking.create(data, { transaction });
};
