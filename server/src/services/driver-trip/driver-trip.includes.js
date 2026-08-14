import db from '#database/models/index';

const { User, Box, Location, BoxShipment, Shipment } = db;

// ======================================================
// ATTRIBUTES
// ======================================================

export const userSafeAttributes = [
  'id',
  'employee_id',
  'name',
  'email',
  'role',
  'phone',
  'position',
  'default_location_id',
];

export const locationAttributes = [
  'id',
  'name',
  'code',
  'type',
  'address',
  'phone',
  'is_active',
];

export const boxAttributes = [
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
];

export const shipmentAttributes = [
  'id',
  'code',
  'sender_name',
  'recipient_name',
  'origin_location_id',
  'destination_location_id',
  'current_location_id',
  'current_box_id',
  'current_driver_trip_id',
  'status',
  'notes',
  'created_at',
  'updated_at',
];

// ======================================================
// INCLUDE FACTORIES
// ======================================================

const createUserInclude = (as, options = {}) => ({
  model: User,
  as,
  attributes: userSafeAttributes,
  ...options,
});

const createLocationInclude = (as, options = {}) => ({
  model: Location,
  as,
  attributes: locationAttributes,
  ...options,
});

// ======================================================
// REUSABLE INCLUDE BUILDERS
// ======================================================

const driverTripLocationInclude = [
  createLocationInclude('fromLocation'),
  createLocationInclude('toLocation', { required: false }),
];

const boxLocationInclude = [
  createLocationInclude('location', { required: false }),
];

const boxShipmentDetailInclude = [
  {
    model: Shipment,
    as: 'shipment',
    attributes: shipmentAttributes,
    required: false,
  },
  createUserInclude('addedBy', { required: false }),
];

const shipmentLocationInclude = [
  createLocationInclude('originLocation', { required: false }),
  createLocationInclude('destinationLocation', { required: false }),
  createLocationInclude('currentLocation', { required: false }),
];

// ======================================================
// DRIVER TRIP LIST
// ======================================================

export const driverTripListInclude = [
  createUserInclude('driver'),
  {
    model: Box,
    as: 'box',
    attributes: boxAttributes,
    include: boxLocationInclude,
  },
  ...driverTripLocationInclude,
];

// ======================================================
// DRIVER TRIP DETAIL
// ======================================================

export const driverTripDetailInclude = [
  createUserInclude('driver'),
  {
    model: Box,
    as: 'box',
    attributes: boxAttributes,
    include: [
      ...boxLocationInclude,
      {
        model: BoxShipment,
        as: 'boxShipments',
        required: false,
        separate: true,
        order: [
          ['removed_at', 'ASC'],
          ['added_at', 'DESC'],
        ],
        include: boxShipmentDetailInclude,
      },
    ],
  },
  ...driverTripLocationInclude,
  {
    model: Shipment,
    as: 'currentShipments',
    attributes: shipmentAttributes,
    required: false,
    separate: true,
    order: [['created_at', 'DESC']],
  },
];

// ======================================================
// DRIVER TRIP SHIPMENTS
// ======================================================

export const activeBoxShipmentInclude = [
  {
    model: Shipment,
    as: 'shipment',
    attributes: shipmentAttributes,
    required: true,
  },
];

export const driverTripShipmentHeaderInclude = [
  createUserInclude('driver'),
  {
    model: Box,
    as: 'box',
    attributes: ['id', 'code', 'name', 'box_date', 'status', 'location_id'],
  },
  ...driverTripLocationInclude,
];

export const driverTripShipmentCollectionInclude = [
  {
    model: Shipment,
    as: 'shipment',
    required: true,
    include: [
      createUserInclude('sender', { required: false }),
      createUserInclude('recipient', { required: false }),
      ...shipmentLocationInclude,
    ],
  },
  createUserInclude('addedBy', { required: false }),
];

// ======================================================
// ORDER CONFIGURATION
// ======================================================

export const driverTripNewestOrder = [['created_at', 'DESC']];
export const driverTripShipmentOrder = [['added_at', 'ASC']];
