export const SHIPMENT_PAGE_LIMITS = {
  my: 5,
  incoming: 10,
};

export const SHIPMENT_STATUSES = {
  PENDING: "pending",
  AT_ORIGIN: "at_origin",
  BOXED: "boxed",
  READY_FOR_PICKUP: "ready_for_pickup",
  PICKED_UP: "picked_up",
  IN_TRANSIT: "in_transit",
  AT_LOCATION: "at_location",
  DELIVERED: "delivered",
  CONFIRMED: "confirmed",
  COMPLETED: "completed",
  RETURN_REQUESTED: "return_requested",
  RETURNING: "returning",
  CANCELLED: "cancelled",
};

export const CANCELABLE_SHIPMENT_STATUSES = [
  SHIPMENT_STATUSES.PENDING,
  SHIPMENT_STATUSES.AT_ORIGIN,
  SHIPMENT_STATUSES.BOXED,
  SHIPMENT_STATUSES.READY_FOR_PICKUP,
];

export const FINISHED_SHIPMENT_STATUSES = [
  SHIPMENT_STATUSES.COMPLETED,
  SHIPMENT_STATUSES.CONFIRMED,
  SHIPMENT_STATUSES.DELIVERED,
  SHIPMENT_STATUSES.CANCELLED,
];

export const CONFIRMABLE_LIST_SHIPMENT_STATUSES = [
  SHIPMENT_STATUSES.AT_LOCATION,
  SHIPMENT_STATUSES.DELIVERED,
  SHIPMENT_STATUSES.CONFIRMED,
];

export const shipmentQueryKeys = {
  all: ["shipments"],
  collections: () => [...shipmentQueryKeys.all, "collections"],
  my: (params) => [...shipmentQueryKeys.collections(), "my", params],
  incoming: (params) => [
    ...shipmentQueryKeys.collections(),
    "incoming",
    params,
  ],
  details: () => [...shipmentQueryKeys.all, "detail"],
  detail: (shipmentId) => [
    ...shipmentQueryKeys.details(),
    shipmentId,
  ],
  trackingAll: () => [...shipmentQueryKeys.all, "tracking"],
  tracking: (shipmentId) => [
    ...shipmentQueryKeys.trackingAll(),
    shipmentId,
  ],
  publicTrackingAll: () => [...shipmentQueryKeys.all, "public-tracking"],
  publicTracking: (shipmentCode) => [
    ...shipmentQueryKeys.publicTrackingAll(),
    shipmentCode,
  ],
};
