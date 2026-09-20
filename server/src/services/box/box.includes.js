import db from '#database/models/index';

const { Box, Location, DriverTrip, BoxShipment, Shipment, User } = db;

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
  'location_flow_type',
  'pickup_assignment_mode',
  'address',
  'phone',
  'is_active',
];

export const boxAttributes = [
  'id',
  'code',
  'name',
  'location_id',
  'destination_location_id',
  'box_date',
  'status',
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
  'shipment_category',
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

export const driverTripAttributes = [
  'id',
  'code',
  'status',
  'driver_id',
  'from_location_id',
  'to_location_id',
];

const boxListLocationAttributes = [
  'id',
  'name',
  'code',
  'type',
  'address',
  'location_flow_type',
  'pickup_assignment_mode',
];

const boxListDriverAttributes = ['id', 'employee_id', 'name'];
const driverLocationAttributes = ['id', 'name', 'code'];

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

const createDriverInclude = (attributes = userSafeAttributes) =>
  createUserInclude('driver', {
    attributes,
    required: false,
    include: [
      createLocationInclude('defaultLocation', {
        attributes: driverLocationAttributes,
        required: false,
      }),
    ],
  });

// ======================================================
// REUSABLE INCLUDE BUILDERS
// ======================================================

const driverTripRelationsInclude = [
  createDriverInclude(),
  createLocationInclude('fromLocation', { required: false }),
  createLocationInclude('toLocation', { required: false }),
];

const boxShipmentDetailInclude = [
  {
    model: Shipment,
    as: 'shipment',
    attributes: shipmentAttributes,
    required: false,
    include: [createLocationInclude('destinationLocation', { required: false })],
  },
  createUserInclude('addedBy', { required: false }),
];

// ======================================================
// PUBLIC INCLUDE PRESETS
// ======================================================

export const boxListInclude = [
  {
    model: Location,
    as: 'location',
    attributes: boxListLocationAttributes,
  },
  {
    model: Location,
    as: 'destinationLocation',
    attributes: boxListLocationAttributes,
    required: false,
  },
  {
    model: DriverTrip,
    as: 'driverTrip',
    attributes: driverTripAttributes,
    required: false,
    include: [createDriverInclude(boxListDriverAttributes)],
  },
];

export const boxDetailInclude = [
  createLocationInclude('location'),
  createLocationInclude('destinationLocation', { required: false }),
  {
    model: DriverTrip,
    as: 'driverTrip',
    attributes: driverTripAttributes,
    required: false,
    include: driverTripRelationsInclude,
  },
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
];

export const shipmentScanInclude = [
  createLocationInclude('originLocation', { required: false }),
  createLocationInclude('destinationLocation', { required: false }),
  createLocationInclude('currentLocation', { required: false }),
  {
    model: Box,
    as: 'currentBox',
    attributes: boxAttributes,
    required: false,
  },
  {
    model: DriverTrip,
    as: 'currentDriverTrip',
    attributes: driverTripAttributes,
    required: false,
  },
];

export const boxShipmentResultInclude = [
  { model: Box, as: 'box', attributes: boxAttributes, required: false },
  {
    model: Shipment,
    as: 'shipment',
    attributes: shipmentAttributes,
    required: false,
  },
  createUserInclude('addedBy', { required: false }),
];

export const activeBoxShipmentReferenceInclude = [
  {
    model: Box,
    as: 'box',
    attributes: ['id', 'code', 'name', 'status', 'location_id'],
    required: false,
  },
];

export const activeShipmentInclude = [
  {
    model: Shipment,
    as: 'shipment',
    attributes: shipmentAttributes,
    required: true,
  },
];

export const openBoxShipmentInclude = [
  {
    model: BoxShipment,
    as: 'boxShipments',
    required: false,
    where: { removed_at: null },
    include: [
      {
        model: Shipment,
        as: 'shipment',
        attributes: ['shipment_category'],
      },
    ],
  },
];

export const boxLocationInclude = [
  createLocationInclude('location', { required: false }),
  createLocationInclude('destinationLocation', { required: false }),
];

export const boxShipmentCollectionInclude = [
  {
    model: Shipment,
    as: 'shipment',
    attributes: shipmentAttributes,
    required: true,
    include: [
      createUserInclude('sender', { required: false }),
      createUserInclude('recipient', { required: false }),
      createLocationInclude('destinationLocation', { required: false }),
    ],
  },
  createUserInclude('addedBy', { required: false }),
];

// ======================================================
// ORDER CONFIGURATION
// ======================================================

export const boxNewestOrder = [['created_at', 'DESC']];
export const openBoxOrder = [['created_at', 'ASC']];
export const boxShipmentCollectionOrder = [
  ['removed_at', 'ASC'],
  ['added_at', 'DESC'],
  ['created_at', 'DESC'],
];
export const incomingBoxOrder = [
  [{ model: DriverTrip, as: 'driverTrip' }, 'arrived_at', 'DESC'],
  [{ model: DriverTrip, as: 'driverTrip' }, 'departed_at', 'DESC'],
  ['created_at', 'DESC'],
];
