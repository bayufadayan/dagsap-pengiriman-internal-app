import { PICKUP_CANCELLATION_STATUS } from '#constants/enums.constants';
import db from '#database/models/index';

const { User, Box, Location, BoxShipment, Shipment, PickupCancellationRequest } = db;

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

const createDriverInclude = () =>
  createUserInclude('driver', {
    include: [
      createLocationInclude('defaultLocation', {
        attributes: ['id', 'name', 'code'],
        required: false,
      }),
    ],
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
  createLocationInclude('destinationLocation', { required: false }),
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

const shipmentLocationInclude = [
  createLocationInclude('originLocation', { required: false }),
  createLocationInclude('destinationLocation', { required: false }),
  createLocationInclude('currentLocation', { required: false }),
];

const pendingCancellationRequestInclude = {
  model: PickupCancellationRequest,
  as: 'cancellationRequests',
  attributes: ['id', 'reason', 'status', 'requested_at', 'created_at'],
  required: false,
  separate: true,
  where: { status: PICKUP_CANCELLATION_STATUS.PENDING },
  order: [['requested_at', 'DESC']],
};

// ======================================================
// DRIVER TRIP LIST
// ======================================================

export const driverTripListInclude = [
  createDriverInclude(),
  {
    model: Box,
    as: 'box',
    attributes: boxAttributes,
    include: boxLocationInclude,
  },
  ...driverTripLocationInclude,
  pendingCancellationRequestInclude,
];

// ======================================================
// DRIVER TRIP DETAIL
// ======================================================

export const driverTripDetailInclude = [
  createDriverInclude(),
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
  pendingCancellationRequestInclude,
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
