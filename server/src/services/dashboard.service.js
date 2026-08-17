import { Op } from 'sequelize';
import db from '#database/models/index';
import {
  COMPLAINT_STATUS,
  SHIPMENT_STATUS,
  DRIVER_TRIP_STATUS,
  BOXES_STATUS,
  PICKUP_CANCELLATION_STATUS,
} from '#constants/enums.constants';
import { AppError } from '#errors/app.error';

const {
  Shipment,
  Location,
  Complaint,
  User,
  DriverTrip,
  Box,
  BoxShipment,
  PickupCancellationRequest,
} = db;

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

const ADMIN_ACTIVE_TRIP_STATUSES = [
  DRIVER_TRIP_STATUS.PREPARING,
  DRIVER_TRIP_STATUS.DEPARTED,
  DRIVER_TRIP_STATUS.ARRIVED,
];

const ADMIN_NON_ACTIVE_SHIPMENT_STATUSES = [
  SHIPMENT_STATUS.CONFIRMED,
  SHIPMENT_STATUS.COMPLETED,
  SHIPMENT_STATUS.CANCELLED,
];

const ADMIN_COMPLETED_SHIPMENT_STATUSES = [SHIPMENT_STATUS.CONFIRMED, SHIPMENT_STATUS.COMPLETED];

const adminUserAttributes = ['id', 'employee_id', 'name'];
const adminBoxAttributes = ['id', 'code', 'status'];

const adminRecentShipmentInclude = [
  {
    model: Location,
    as: 'originLocation',
    attributes: locationAttributes,
    required: false,
  },
  {
    model: Location,
    as: 'destinationLocation',
    attributes: locationAttributes,
    required: false,
  },
];

const adminRecentTripInclude = [
  {
    model: User,
    as: 'driver',
    attributes: adminUserAttributes,
    required: false,
  },
  {
    model: Box,
    as: 'box',
    attributes: adminBoxAttributes,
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
];

export const getAdminDashboardDataService = async () => {
  const [
    totalUsers,
    activeShipments,
    completedShipments,
    activeTrips,
    openBoxes,
    activeLocations,
    totalBoxes,
    recentShipmentRows,
    recentTripRows,
  ] = await Promise.all([
    User.count(),

    Shipment.count({
      where: {
        status: {
          [Op.notIn]: ADMIN_NON_ACTIVE_SHIPMENT_STATUSES,
        },
      },
    }),

    Shipment.count({
      where: {
        status: {
          [Op.in]: ADMIN_COMPLETED_SHIPMENT_STATUSES,
        },
      },
    }),

    DriverTrip.count({
      where: {
        status: {
          [Op.in]: ADMIN_ACTIVE_TRIP_STATUSES,
        },
      },
    }),

    Box.count({
      where: {
        status: BOXES_STATUS.OPEN,
      },
    }),

    Location.count({
      where: {
        is_active: true,
      },
    }),

    Box.count(),

    Shipment.findAll({
      attributes: [
        'id',
        'code',
        'sender_name',
        'recipient_name',
        'origin_location_id',
        'destination_location_id',
        'status',
        'created_at',
      ],
      include: adminRecentShipmentInclude,
      order: [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ],
      limit: 20,
    }),

    DriverTrip.findAll({
      attributes: [
        'id',
        'code',
        'driver_id',
        'box_id',
        'from_location_id',
        'to_location_id',
        'status',
        'departed_at',
        'created_at',
      ],
      include: adminRecentTripInclude,
      order: [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ],
      limit: 20,
    }),
  ]);

  return {
    stats: {
      total_users: totalUsers,
      active_shipments: activeShipments,
      completed_shipments: completedShipments,
      active_trips: activeTrips,
      open_boxes: openBoxes,
      active_locations: activeLocations,
      total_boxes: totalBoxes,
    },
    recent_shipments: recentShipmentRows.map((shipment) => shipment.get({ plain: true })),
    recent_trips: recentTripRows.map((trip) => trip.get({ plain: true })),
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

const mapActiveBox = (box) => {
  const plain = box.get({ plain: true });
  const boxShipments = plain.boxShipments || [];

  return {
    id: plain.id,
    code: plain.code,
    name: plain.name,
    location_id: plain.location_id,
    box_date: plain.box_date,
    status: plain.status,
    img_qrcode_url: plain.img_qrcode_url,
    locked_at: plain.locked_at,
    picked_up_at: plain.picked_up_at,
    completed_at: plain.completed_at,
    notes: plain.notes,
    created_at: plain.created_at,
    updated_at: plain.updated_at,
    location: plain.location
      ? {
          id: plain.location.id,
          name: plain.location.name,
          code: plain.location.code,
        }
      : null,
    shipment_count: boxShipments.length,
    shipments: boxShipments.map((boxShipment) => ({
      id: boxShipment.shipment?.id,
      code: boxShipment.shipment?.code,
      sender_name: boxShipment.shipment?.sender_name,
      recipient_name: boxShipment.shipment?.recipient_name,
      status: boxShipment.shipment?.status,
      added_at: boxShipment.added_at,
    })),
  };
};

const resolvePicLocationId = async (actor) => {
  const user = await User.findByPk(actor.id, {
    attributes: ['id', 'name', 'role', 'default_location_id'],
  });

  if (!user) {
    throw new AppError('User login tidak ditemukan', 404);
  }

  if (!user.default_location_id) {
    throw new AppError('PIC belum memiliki default lokasi', 400);
  }

  return user.default_location_id;
};

export const getPicDashboardDataService = async (actor) => {
  const locationId = await resolvePicLocationId(actor);

  const [
    shipmentAtLocation,
    readyForBox,
    incomingTrips,
    activeComplaints,
    activeBoxRows,
    pendingCancellationRows,
  ] =
    await Promise.all([
      Shipment.count({
        where: {
          current_location_id: locationId,
          status: {
            [Op.in]: [
              SHIPMENT_STATUS.PENDING,
              SHIPMENT_STATUS.AT_ORIGIN,
              SHIPMENT_STATUS.AT_LOCATION,
              SHIPMENT_STATUS.RETURN_REQUESTED,
            ],
          },
        },
      }),

      Shipment.count({
        where: {
          current_box_id: null,
          status: {
            [Op.in]: [
              SHIPMENT_STATUS.PENDING,
              SHIPMENT_STATUS.AT_ORIGIN,
              SHIPMENT_STATUS.AT_LOCATION,
              SHIPMENT_STATUS.RETURN_REQUESTED,
            ],
          },
          [Op.or]: [{ current_location_id: locationId }, { origin_location_id: locationId }],
        },
      }),

      DriverTrip.count({
        where: {
          to_location_id: locationId,
          status: {
            [Op.in]: [
              DRIVER_TRIP_STATUS.PREPARING,
              DRIVER_TRIP_STATUS.DEPARTED,
              DRIVER_TRIP_STATUS.ARRIVED,
            ],
          },
        },
      }),

      Complaint.count({
        where: {
          status: {
            [Op.in]: ACTIVE_COMPLAINT_STATUSES,
          },
        },
        include: [
          {
            model: Shipment,
            as: 'shipment',
            attributes: [],
            required: true,
            where: {
              [Op.or]: [
                { current_location_id: locationId },
                { origin_location_id: locationId },
                { destination_location_id: locationId },
              ],
            },
          },
        ],
        distinct: true,
      }),

      Box.findAll({
        where: {
          location_id: locationId,
          status: {
            [Op.in]: [BOXES_STATUS.OPEN, BOXES_STATUS.LOCKED, BOXES_STATUS.PICKED_UP],
          },
        },
        attributes: [
          'id',
          'code',
          'name',
          'location_id',
          'box_date',
          'status',
          'img_qrcode_url',
          'locked_at',
          'picked_up_at',
          'completed_at',
          'notes',
          'created_at',
          'updated_at',
        ],
        include: [
          {
            model: Location,
            as: 'location',
            attributes: locationAttributes,
            required: false,
          },
          {
            model: BoxShipment,
            as: 'boxShipments',
            required: false,
            where: {
              removed_at: null,
            },
            attributes: ['id', 'shipment_id', 'added_at', 'removed_at'],
            include: [
              {
                model: Shipment,
                as: 'shipment',
                attributes: ['id', 'code', 'sender_name', 'recipient_name', 'status'],
                required: false,
              },
            ],
          },
        ],
        order: [
          ['box_date', 'DESC'],
          ['created_at', 'DESC'],
        ],
        limit: 10,
      }),

      PickupCancellationRequest.findAll({
        where: {
          origin_location_id: locationId,
          status: PICKUP_CANCELLATION_STATUS.PENDING,
        },
        attributes: [
          'id',
          'driver_trip_id',
          'trip_code',
          'box_id',
          'driver_id',
          'reason',
          'status',
          'requested_at',
          'created_at',
        ],
        include: [
          {
            model: User,
            as: 'driver',
            attributes: ['id', 'employee_id', 'name', 'phone'],
          },
          {
            model: Box,
            as: 'box',
            attributes: ['id', 'code', 'name', 'status', 'box_date'],
          },
          {
            model: DriverTrip,
            as: 'driverTrip',
            attributes: ['id', 'code', 'status', 'to_location_id'],
            required: false,
          },
        ],
        order: [['requested_at', 'ASC']],
      }),
    ]);

  return {
    location_id: locationId,
    stats: {
      shipment_at_location: shipmentAtLocation,
      ready_for_box: readyForBox,
      incoming_trips: incomingTrips,
      complaints: activeComplaints,
      pending_pickup_cancellations: pendingCancellationRows.length,
    },
    active_boxes: activeBoxRows.map(mapActiveBox),
    pickup_cancellation_requests: pendingCancellationRows,
  };
};
