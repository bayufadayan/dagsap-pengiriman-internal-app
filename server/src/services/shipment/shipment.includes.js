import db from '#database/models/index';

const {
  Shipment,
  User,
  Location,
  Box,
  DriverTrip,
  ShipmentItem,
  ShipmentTracking,
  DeliveryProof,
  Complaint,
} = db;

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
  'locked_at',
  'picked_up_at',
  'completed_at',
  'notes',
];

export const driverTripAttributes = [
  'id',
  'code',
  'driver_id',
  'box_id',
  'from_location_id',
  'to_location_id',
  'status',
  'departed_at',
  'arrived_at',
  'completed_at',
  'notes',
];

export const shipmentSummaryAttributes = [
  'id',
  'code',
  'status',
  'sender_name',
  'recipient_name',
  'created_at',
];

const shipmentReferenceAttributes = [
  'id',
  'code',
  'status',
  'sender_name',
  'recipient_name',
];

const returnShipmentAttributes = [...shipmentReferenceAttributes, 'created_at'];

// ======================================================
// INCLUDE FACTORIES
// ======================================================

const createUserInclude = (
  as,
  { attributes = userSafeAttributes, required = false, include } = {}
) => ({
  model: User,
  as,
  attributes,
  required,
  ...(include ? { include } : {}),
});

const createLocationInclude = (
  as,
  { attributes = locationAttributes, required = false, include } = {}
) => ({
  model: Location,
  as,
  attributes,
  required,
  ...(include ? { include } : {}),
});

const createBoxInclude = (
  as,
  { attributes = boxAttributes, required = false, include } = {}
) => ({
  model: Box,
  as,
  attributes,
  required,
  ...(include ? { include } : {}),
});

const createDriverTripInclude = (
  as,
  { attributes = driverTripAttributes, required = false, include } = {}
) => ({
  model: DriverTrip,
  as,
  attributes,
  required,
  ...(include ? { include } : {}),
});

// ======================================================
// REUSABLE INCLUDE BUILDERS
// ======================================================

const buildShipmentBaseInclude = () => [
  createUserInclude('createdBy'),
  createUserInclude('sender'),
  createUserInclude('recipient'),
  createLocationInclude('originLocation'),
  createLocationInclude('destinationLocation'),
  createLocationInclude('currentLocation'),
  createBoxInclude('currentBox'),
];

const buildDriverTripDetailInclude = () => [
  createUserInclude('driver'),
  createBoxInclude('box'),
  createLocationInclude('fromLocation'),
  createLocationInclude('toLocation'),
];

const buildDeliveryProofUploaderInclude = () => [
  createUserInclude('uploadedBy'),
];

const buildComplaintUserInclude = () => [
  createUserInclude('reportedBy'),
  createUserInclude('assignedTo'),
];

// ======================================================
// SHIPMENT SUMMARY
// ======================================================

export const shipmentSummaryLocationInclude = [
  createLocationInclude('originLocation', {
    attributes: ['name'],
  }),
  createLocationInclude('destinationLocation', {
    attributes: ['name'],
  }),
  createLocationInclude('currentLocation', {
    attributes: ['name'],
  }),
];

// ======================================================
// SHIPMENT LIST
// ======================================================

export const shipmentListInclude = [
  ...buildShipmentBaseInclude(),
  createDriverTripInclude('currentDriverTrip'),
];

// ======================================================
// TRACKING TIMELINE
// ======================================================

export const trackingTimelineInclude = [
  createLocationInclude('location'),
  createLocationInclude('fromLocation'),
  createLocationInclude('toLocation'),
  createBoxInclude('box'),
  createDriverTripInclude('driverTrip'),
  createUserInclude('actor'),
];

// ======================================================
// SHIPMENT DETAIL
// ======================================================

const shipmentDetailRelationInclude = [
  createDriverTripInclude('currentDriverTrip', {
    include: buildDriverTripDetailInclude(),
  }),
  {
    model: Shipment,
    as: 'parentShipment',
    attributes: shipmentReferenceAttributes,
    required: false,
  },
  {
    model: Shipment,
    as: 'returnShipments',
    attributes: returnShipmentAttributes,
    required: false,
  },
  {
    model: ShipmentItem,
    as: 'items',
    required: false,
  },
  {
    model: ShipmentTracking,
    as: 'trackingLogs',
    required: false,
    include: trackingTimelineInclude,
  },
  {
    model: DeliveryProof,
    as: 'deliveryProofs',
    required: false,
    include: buildDeliveryProofUploaderInclude(),
  },
  {
    model: Complaint,
    as: 'complaints',
    required: false,
    include: buildComplaintUserInclude(),
  },
];

export const shipmentDetailInclude = [
  ...buildShipmentBaseInclude(),
  ...shipmentDetailRelationInclude,
];

export const shipmentDetailIncludeWithoutTracking =
  shipmentDetailInclude.filter(({ as }) => as !== 'trackingLogs');

export const shipmentDetailOrder = [
  [{ model: ShipmentTracking, as: 'trackingLogs' }, 'created_at', 'ASC'],
  [{ model: Complaint, as: 'complaints' }, 'created_at', 'DESC'],
  [{ model: ShipmentItem, as: 'items' }, 'position', 'ASC'],
  [{ model: ShipmentItem, as: 'items' }, 'created_at', 'ASC'],
  [{ model: ShipmentItem, as: 'items' }, 'id', 'ASC'],
  [{ model: DeliveryProof, as: 'deliveryProofs' }, 'created_at', 'DESC'],
  [{ model: Shipment, as: 'returnShipments' }, 'created_at', 'DESC'],
];

// ======================================================
// COMPLAINT DETAIL
// ======================================================

export const complaintDetailInclude = [
  {
    model: Shipment,
    as: 'shipment',
    attributes: shipmentReferenceAttributes,
  },
  createUserInclude('reportedBy', {
    required: true,
  }),
  createUserInclude('assignedTo'),
];

// ======================================================
// DELIVERY PROOF DETAIL
// ======================================================

export const deliveryProofInclude = [
  {
    model: Shipment,
    as: 'shipment',
    attributes: shipmentReferenceAttributes,
  },
  createUserInclude('uploadedBy'),
];

export const deliveryProofUploaderInclude = buildDeliveryProofUploaderInclude();
