import { Op } from 'sequelize';

import db from '#database/models/index';
import { SHIPMENT_TRACKING_EVENT } from '#shared/constants/enum.constants';

const { Shipment, ShipmentTracking } = db;

export const findHistoryProofEvents = (contexts) => {
  if (contexts.length === 0) return [];
  return ShipmentTracking.findAll({
    where: {
      event_type: {
        [Op.in]: [
          SHIPMENT_TRACKING_EVENT.AT_DESTINATION,
          SHIPMENT_TRACKING_EVENT.AT_TRANSIT,
          SHIPMENT_TRACKING_EVENT.HANDED_TO_RECIPIENT,
        ],
      },
      [Op.or]: contexts.map(({ shipmentIds, start, end }) => ({
        shipment_id: { [Op.in]: shipmentIds },
        created_at: { [Op.gte]: start, [Op.lt]: end },
      })),
    },
    attributes: [
      'id',
      'shipment_id',
      'driver_trip_id',
      'actor_id',
      'event_type',
      'metadata',
      'created_at',
    ],
  });
};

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
  return ShipmentTracking.create(
    {
      shipment_id: data.shipment_id,
      box_id: data.box_id,
      driver_trip_id: data.driver_trip_id,
      location_id: data.location_id,
      from_location_id: data.from_location_id,
      to_location_id: data.to_location_id,
      actor_id: data.actor_id,
      event_type: data.event_type,
      shipment_status: data.shipment_status,
      title: data.title,
      description: data.description,
      metadata: data.metadata,
    },
    { transaction: transaction }
  );
};

export const findAllByShipmentId = (shipmentId) => {
  return ShipmentTracking.findAll({
    where: {
      shipment_id: shipmentId,
    },
    order: [
      ['created_at', 'ASC'],
      ['id', 'ASC'],
    ],
  });
};

export const bulkCreateShipmentTracking = (rows, transaction) => {
  return ShipmentTracking.bulkCreate(rows, {
    transaction,
  });
};
