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

export const shipmentSummaryLocationInclude = [
  {
    model: Location,
    as: 'originLocation',
    attributes: ['name'],
    required: false,
  },
  {
    model: Location,
    as: 'destinationLocation',
    attributes: ['name'],
    required: false,
  },
  {
    model: Location,
    as: 'currentLocation',
    attributes: ['name'],
    required: false,
  },
];

export const shipmentListInclude = [
  {
    model: User,
    as: 'createdBy',
    attributes: userSafeAttributes,
    required: false,
  },
  {
    model: User,
    as: 'sender',
    attributes: userSafeAttributes,
    required: false,
  },
  {
    model: User,
    as: 'recipient',
    attributes: userSafeAttributes,
    required: false,
  },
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

export const trackingTimelineInclude = [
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
  {
    model: Box,
    as: 'box',
    attributes: boxAttributes,
    required: false,
  },
  {
    model: DriverTrip,
    as: 'driverTrip',
    attributes: driverTripAttributes,
    required: false,
  },
  {
    model: User,
    as: 'actor',
    attributes: userSafeAttributes,
    required: false,
  },
];

const shipmentDetailBaseInclude = shipmentListInclude.filter(
  ({ as }) => as !== 'currentDriverTrip'
);

export const shipmentDetailInclude = [
  ...shipmentDetailBaseInclude,
  {
    model: DriverTrip,
    as: 'currentDriverTrip',
    attributes: driverTripAttributes,
    required: false,
    include: [
      {
        model: User,
        as: 'driver',
        attributes: userSafeAttributes,
        required: false,
      },
      {
        model: Box,
        as: 'box',
        attributes: boxAttributes,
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
  },
  {
    model: Shipment,
    as: 'parentShipment',
    attributes: ['id', 'code', 'status', 'sender_name', 'recipient_name'],
    required: false,
  },
  {
    model: Shipment,
    as: 'returnShipments',
    attributes: [
      'id',
      'code',
      'status',
      'sender_name',
      'recipient_name',
      'created_at',
    ],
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
    include: [
      {
        model: User,
        as: 'uploadedBy',
        attributes: userSafeAttributes,
        required: false,
      },
    ],
  },
  {
    model: Complaint,
    as: 'complaints',
    required: false,
    include: [
      {
        model: User,
        as: 'reportedBy',
        attributes: userSafeAttributes,
        required: false,
      },
      {
        model: User,
        as: 'assignedTo',
        attributes: userSafeAttributes,
        required: false,
      },
    ],
  },
];

export const shipmentDetailIncludeWithoutTracking =
  shipmentDetailInclude.filter(({ as }) => as !== 'trackingLogs');

export const shipmentDetailOrder = [
  [{ model: ShipmentTracking, as: 'trackingLogs' }, 'created_at', 'ASC'],
  [{ model: Complaint, as: 'complaints' }, 'created_at', 'DESC'],
  [{ model: ShipmentItem, as: 'items' }, 'created_at', 'ASC'],
  [{ model: DeliveryProof, as: 'deliveryProofs' }, 'created_at', 'DESC'],
  [{ model: Shipment, as: 'returnShipments' }, 'created_at', 'DESC'],
];

export const complaintDetailInclude = [
  {
    model: Shipment,
    as: 'shipment',
    attributes: ['id', 'code', 'sender_name', 'recipient_name', 'status'],
  },
  {
    model: User,
    as: 'reportedBy',
    attributes: userSafeAttributes,
  },
  {
    model: User,
    as: 'assignedTo',
    attributes: userSafeAttributes,
    required: false,
  },
];

export const deliveryProofInclude = [
  {
    model: Shipment,
    as: 'shipment',
    attributes: ['id', 'code', 'sender_name', 'recipient_name', 'status'],
  },
  {
    model: User,
    as: 'uploadedBy',
    attributes: userSafeAttributes,
    required: false,
  },
];

export const deliveryProofUploaderInclude = [
  {
    model: User,
    as: 'uploadedBy',
    attributes: userSafeAttributes,
    required: false,
  },
];
