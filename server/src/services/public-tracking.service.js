import { Op } from 'sequelize';

import {
  BOXES_STATUS,
  DRIVER_TRIP_STATUS,
  SHIPMENT_TRACKING_EVENT_TYPE,
} from '#constants/enums.constants';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';

const {
  Box,
  BoxShipment,
  DeliveryProof,
  DriverTrip,
  Location,
  Shipment,
  ShipmentItem,
  ShipmentTracking,
  User,
} = db;

const locationAttributes = ['name', 'code'];

const mapLocation = (location) => {
  if (!location) return null;

  return {
    name: location.name,
    code: location.code,
  };
};

const getShipmentName = (items, category) => {
  if (items.length === 0) return category;
  if (items.length === 1) return items[0].item_name;

  return `${items[0].item_name} +${items.length - 1} item lainnya`;
};

const getBoxStatusAt = (box) => {
  const statusTimestamp = {
    [BOXES_STATUS.OPEN]: box.created_at,
    [BOXES_STATUS.LOCKED]: box.locked_at,
    [BOXES_STATUS.PICKED_UP]: box.picked_up_at,
    [BOXES_STATUS.COMPLETED]: box.completed_at,
    [BOXES_STATUS.CANCELLED]: box.updated_at,
  };

  return statusTimestamp[box.status] ?? box.updated_at;
};

const getTripStatusAt = (trip) => {
  const statusTimestamp = {
    [DRIVER_TRIP_STATUS.PREPARING]: trip.created_at,
    [DRIVER_TRIP_STATUS.DEPARTED]: trip.departed_at,
    [DRIVER_TRIP_STATUS.ARRIVED]: trip.arrived_at,
    [DRIVER_TRIP_STATUS.COMPLETED]: trip.completed_at,
    [DRIVER_TRIP_STATUS.CANCELLED]: trip.updated_at,
  };

  return statusTimestamp[trip.status] ?? trip.updated_at;
};

const getTimelineDescription = (tracking) => {
  const locationName = tracking.location?.name;
  const fromName = tracking.fromLocation?.name;
  const toName = tracking.toLocation?.name;

  const descriptions = {
    [SHIPMENT_TRACKING_EVENT_TYPE.CREATED]: 'Shipment dibuat',
    [SHIPMENT_TRACKING_EVENT_TYPE.SCANNED_BY_ORIGIN_PIC]: locationName
      ? `Shipment dipindai di ${locationName}`
      : 'Shipment dipindai oleh PIC asal',
    [SHIPMENT_TRACKING_EVENT_TYPE.ADDED_TO_BOX]:
      'Shipment dimasukkan ke box',
    [SHIPMENT_TRACKING_EVENT_TYPE.RE_ADDED_TO_BOX]:
      'Shipment dimasukkan kembali ke box',
    [SHIPMENT_TRACKING_EVENT_TYPE.BOX_LOCKED]: 'Box dikunci',
    [SHIPMENT_TRACKING_EVENT_TYPE.PICKUP_SCANNED_BY_DRIVER]:
      'Shipment diambil oleh driver',
    [SHIPMENT_TRACKING_EVENT_TYPE.DRIVER_DESTINATION_SET]: toName
      ? `Tujuan perjalanan ditetapkan ke ${toName}`
      : 'Tujuan perjalanan ditetapkan',
    [SHIPMENT_TRACKING_EVENT_TYPE.DEPARTED]: fromName
      ? `Shipment berangkat dari ${fromName}`
      : 'Shipment mulai diberangkatkan',
    [SHIPMENT_TRACKING_EVENT_TYPE.ARRIVED_AT_LOCATION]: locationName
      ? `Shipment tiba di ${locationName}`
      : 'Shipment tiba di lokasi transit',
    [SHIPMENT_TRACKING_EVENT_TYPE.SCANNED_BY_PIC_AT_LOCATION]: locationName
      ? `Shipment dipindai oleh PIC di ${locationName}`
      : 'Shipment dipindai oleh PIC lokasi',
    [SHIPMENT_TRACKING_EVENT_TYPE.SORTED_AT_LOCATION]: locationName
      ? `Shipment disortir di ${locationName}`
      : 'Shipment selesai disortir',
    [SHIPMENT_TRACKING_EVENT_TYPE.FORWARDED_TO_NEXT_BOX]:
      'Shipment diteruskan ke box berikutnya',
    [SHIPMENT_TRACKING_EVENT_TYPE.ARRIVED_AT_DESTINATION]:
      locationName || toName
        ? `Shipment tiba di ${locationName ?? toName}`
        : 'Shipment tiba di tujuan',
    [SHIPMENT_TRACKING_EVENT_TYPE.HANDED_TO_RECIPIENT]:
      'Shipment diserahkan kepada penerima',
    [SHIPMENT_TRACKING_EVENT_TYPE.CONFIRMED_BY_RECIPIENT]:
      'Shipment dikonfirmasi oleh penerima',
    [SHIPMENT_TRACKING_EVENT_TYPE.RETURN_REQUESTED]:
      'Pengembalian shipment diajukan',
    [SHIPMENT_TRACKING_EVENT_TYPE.RETURN_SHIPMENT_CREATED]:
      'Shipment pengembalian dibuat',
    [SHIPMENT_TRACKING_EVENT_TYPE.COMPLAINT_CREATED]:
      'Komplain shipment dibuat',
    [SHIPMENT_TRACKING_EVENT_TYPE.STATUS_CHANGED]:
      'Status shipment diperbarui',
    [SHIPMENT_TRACKING_EVENT_TYPE.CANCELLED]: 'Shipment dibatalkan',
  };

  return descriptions[tracking.event_type] ?? 'Status shipment diperbarui';
};

const getDriverTrips = async (trackingLogs, currentDriverTripId) => {
  const driverTripIds = new Set(
    trackingLogs.map((tracking) => tracking.driver_trip_id).filter(Boolean)
  );

  if (currentDriverTripId) driverTripIds.add(currentDriverTripId);
  if (driverTripIds.size === 0) return [];

  const trips = await DriverTrip.findAll({
    where: {
      id: { [Op.in]: [...driverTripIds] },
    },
    attributes: [
      'code',
      'status',
      'created_at',
      'updated_at',
      'departed_at',
      'arrived_at',
      'completed_at',
    ],
    include: [
      {
        model: User,
        as: 'driver',
        attributes: ['name'],
        include: [
          {
            model: Location,
            as: 'defaultLocation',
            attributes: ['code'],
            required: false,
          },
        ],
      },
      {
        model: Location,
        as: 'fromLocation',
        attributes: locationAttributes,
      },
      {
        model: Location,
        as: 'toLocation',
        attributes: locationAttributes,
        required: false,
      },
    ],
    order: [['created_at', 'ASC']],
  });

  return trips.map((tripModel) => {
    const trip = tripModel.get({ plain: true });

    return {
      code: trip.code,
      status: trip.status,
      status_at: getTripStatusAt(trip),
      driver: {
        name: trip.driver?.name ?? null,
        location_code: trip.driver?.defaultLocation?.code ?? null,
      },
      from: mapLocation(trip.fromLocation),
      to: mapLocation(trip.toLocation),
    };
  });
};

export const getPublicTrackingByCodeService = async (shipmentCode) => {
  const shipmentModel = await Shipment.findOne({
    where: { code: shipmentCode },
    attributes: [
      'id',
      'code',
      'shipment_category',
      'recipient_name',
      'status',
      'current_driver_trip_id',
      'created_at',
      'updated_at',
    ],
    include: [
      {
        model: Location,
        as: 'originLocation',
        attributes: locationAttributes,
      },
      {
        model: Location,
        as: 'destinationLocation',
        attributes: locationAttributes,
      },
      {
        model: Location,
        as: 'currentLocation',
        attributes: locationAttributes,
        required: false,
      },
    ],
  });

  if (!shipmentModel) {
    throw new AppError('Tracking shipment tidak ditemukan', 404);
  }

  const shipment = shipmentModel.get({ plain: true });

  const [itemModels, deliveryProofModels, boxShipmentModels, trackingModels] =
    await Promise.all([
      ShipmentItem.findAll({
        where: { shipment_id: shipment.id },
        attributes: ['item_name', 'quantity', 'position', 'created_at'],
        order: [
          ['position', 'ASC'],
          ['created_at', 'ASC'],
        ],
      }),
      DeliveryProof.findAll({
        where: { shipment_id: shipment.id },
        attributes: ['file_url', 'created_at'],
        order: [['created_at', 'DESC']],
      }),
      BoxShipment.findAll({
        where: { shipment_id: shipment.id },
        attributes: ['added_at', 'removed_at'],
        include: [
          {
            model: Box,
            as: 'box',
            attributes: [
              'code',
              'name',
              'status',
              'locked_at',
              'picked_up_at',
              'completed_at',
              'created_at',
              'updated_at',
            ],
            include: [
              {
                model: Location,
                as: 'location',
                attributes: locationAttributes,
              },
              {
                model: Location,
                as: 'destinationLocation',
                attributes: locationAttributes,
                required: false,
              },
            ],
          },
        ],
        order: [['added_at', 'ASC']],
      }),
      ShipmentTracking.findAll({
        where: { shipment_id: shipment.id },
        attributes: [
          'driver_trip_id',
          'event_type',
          'shipment_status',
          'created_at',
        ],
        include: [
          {
            model: Location,
            as: 'location',
            attributes: locationAttributes,
            required: false,
          },
          {
            model: Location,
            as: 'fromLocation',
            attributes: locationAttributes,
            required: false,
          },
          {
            model: Location,
            as: 'toLocation',
            attributes: locationAttributes,
            required: false,
          },
        ],
        order: [['created_at', 'ASC']],
      }),
    ]);

  const items = itemModels.map((item) => item.get({ plain: true }));
  const trackingLogs = trackingModels.map((tracking) =>
    tracking.get({ plain: true })
  );
  const driverTrips = await getDriverTrips(
    trackingLogs,
    shipment.current_driver_trip_id
  );

  return {
    shipment: {
      code: shipment.code,
      shipment_name: getShipmentName(items, shipment.shipment_category),
      category: shipment.shipment_category,
      status: shipment.status,
      recipient_name: shipment.recipient_name,
      origin: mapLocation(shipment.originLocation),
      destination: mapLocation(shipment.destinationLocation),
      current_location: mapLocation(shipment.currentLocation),
      created_at: shipment.created_at,
      updated_at: shipment.updated_at,
    },
    delivery_proofs: deliveryProofModels.map((proofModel) => {
      const proof = proofModel.get({ plain: true });

      return {
        file_url: proof.file_url,
        uploaded_at: proof.created_at,
      };
    }),
    items: items.map((item) => ({
      name: item.item_name,
      quantity: item.quantity,
    })),
    box_history: boxShipmentModels.map((boxShipmentModel) => {
      const boxShipment = boxShipmentModel.get({ plain: true });
      const { box } = boxShipment;

      return {
        name: box.name,
        code: box.code,
        status: box.status,
        status_at: getBoxStatusAt(box),
        origin: mapLocation(box.location),
        destination: mapLocation(box.destinationLocation),
        added_at: boxShipment.added_at,
        removed_at: boxShipment.removed_at,
      };
    }),
    driver_trips: driverTrips,
    timeline: trackingLogs.map((tracking) => ({
      event_type: tracking.event_type,
      shipment_status: tracking.shipment_status,
      description: getTimelineDescription(tracking),
      location: mapLocation(tracking.location),
      from: mapLocation(tracking.fromLocation),
      to: mapLocation(tracking.toLocation),
      occurred_at: tracking.created_at,
    })),
  };
};
