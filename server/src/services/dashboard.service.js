import { Op } from 'sequelize';
import db from '#database/models/index';
import { COMPLAINT_STATUS, SHIPMENT_STATUS } from '#constants/enums.constants';

const { Shipment, Location, Complaint } = db;

const locationAttributes = ['id', 'name', 'code'];

const ACTIVE_SHIPMENT_STATUSES = [
  SHIPMENT_STATUS.PENDING,
  SHIPMENT_STATUS.AT_ORIGIN,
  SHIPMENT_STATUS.BOXED,
  SHIPMENT_STATUS.READY_FOR_PICKUP,
  SHIPMENT_STATUS.PICKED_UP,
  SHIPMENT_STATUS.IN_TRANSIT,
  SHIPMENT_STATUS.AT_LOCATION,
  SHIPMENT_STATUS.RETURN_REQUESTED,
  SHIPMENT_STATUS.RETURNING,
];

const FINISHED_SHIPMENT_STATUSES = [
  SHIPMENT_STATUS.DELIVERED,
  SHIPMENT_STATUS.CONFIRMED,
  SHIPMENT_STATUS.COMPLETED,
  SHIPMENT_STATUS.CANCELLED,
];

const ACTIVE_COMPLAINT_STATUSES = [COMPLAINT_STATUS.OPEN, COMPLAINT_STATUS.IN_REVIEW];

const buildOwnedShipmentWhere = (userId, extraWhere = {}) => ({
  [Op.and]: [
    {
      [Op.or]: [{ created_by_id: userId }, { sender_id: userId }],
    },
    extraWhere,
  ],
});

const mapRecentShipment = (shipment) => {
  const plain = shipment.get({ plain: true });

  return {
    id: plain.id,
    code: plain.code,
    recipient_name: plain.recipient_name,
    recipient_phone: plain.recipient_phone,
    destination_location: plain.destinationLocation
      ? {
          id: plain.destinationLocation.id,
          name: plain.destinationLocation.name,
          code: plain.destinationLocation.code,
        }
      : null,
    status: plain.status,
    created_at: plain.created_at,
  };
};

const mapIncomingShipment = (shipment) => {
  const plain = shipment.get({ plain: true });

  return {
    id: plain.id,
    code: plain.code,
    sender_name: plain.sender_name,
    origin_location: plain.originLocation
      ? {
          id: plain.originLocation.id,
          name: plain.originLocation.name,
          code: plain.originLocation.code,
        }
      : null,
    destination_location: plain.destinationLocation
      ? {
          id: plain.destinationLocation.id,
          name: plain.destinationLocation.name,
          code: plain.destinationLocation.code,
        }
      : null,
    status: plain.status,
  };
};

export const getUserDashboardDataService = async (userId) => {
  const [
    activeShipments,
    completeShipments,
    incomingShipments,
    issuedShipments,
    recentShipmentRows,
    incomingShipmentRows,
  ] = await Promise.all([
    Shipment.count({
      where: buildOwnedShipmentWhere(userId, {
        status: {
          [Op.notIn]: FINISHED_SHIPMENT_STATUSES,
        },
      }),
    }),

    Shipment.count({
      where: buildOwnedShipmentWhere(userId, {
        status: SHIPMENT_STATUS.COMPLETED,
      }),
    }),

    Shipment.count({
      where: {
        recipient_id: userId,
        status: {
          [Op.in]: ACTIVE_SHIPMENT_STATUSES,
        },
      },
    }),

    Shipment.count({
      where: buildOwnedShipmentWhere(userId),
      include: [
        {
          model: Complaint,
          as: 'complaints',
          attributes: [],
          required: true,
          where: {
            status: {
              [Op.in]: ACTIVE_COMPLAINT_STATUSES,
            },
          },
        },
      ],
      distinct: true,
    }),

    Shipment.findAll({
      where: buildOwnedShipmentWhere(userId),
      attributes: [
        'id',
        'code',
        'recipient_name',
        'recipient_phone',
        'destination_location_id',
        'status',
        'created_at',
      ],
      include: [
        {
          model: Location,
          as: 'destinationLocation',
          attributes: locationAttributes,
        },
      ],
      order: [['created_at', 'DESC']],
      limit: 5,
    }),

    Shipment.findAll({
      where: {
        recipient_id: userId,
        status: {
          [Op.in]: ACTIVE_SHIPMENT_STATUSES,
        },
      },
      attributes: [
        'id',
        'code',
        'sender_name',
        'origin_location_id',
        'destination_location_id',
        'status',
        'created_at',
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
      ],
      order: [['created_at', 'ASC']],
      limit: 5,
    }),
  ]);

  return {
    stats: {
      active_shipments: activeShipments,
      complete_shipments: completeShipments,
      incoming_shipments: incomingShipments,
      issued_shipments: issuedShipments,
    },
    recent_shipment: recentShipmentRows.map(mapRecentShipment),
    incoming_shipment: incomingShipmentRows.map(mapIncomingShipment),
  };
};
