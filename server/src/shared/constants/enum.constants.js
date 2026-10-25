export const LOCATION_TYPE = Object.freeze({
  OFFICE: 'office',
  FACTORY: 'factory',
  OTHER: 'other',
});

export const LOCATION_ACCESS_TYPE = Object.freeze({
  STANDARD: 'standard',
  EXECUTIVE: 'executive',
});

export const OPERATION_MODE = Object.freeze({
  STANDARD: 'standard',
  PIC_LESS: 'pic_less',
});

export const PICKUP_METHOD = Object.freeze({
  PIC_ASSIGNED: 'pic_assigned',
  DRIVER_SELF_SERVICE: 'driver_self_service',
});

export const ROLE = Object.freeze({
  USER: 'user',
  DRIVER: 'driver',
  COURIER: 'courier',
  PIC: 'pic',
  SUPER_ADMIN: 'super_admin',
});

export const BOXES_STATUS = Object.freeze({
  OPEN: 'open',
  LOCKED: 'locked',
  ASSIGNED: 'assigned',
  PICKED_UP: 'picked_up',
  ARRIVED: 'arrived',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
});

export const TRIP_STATUS = Object.freeze({
  ASSIGNED: 'assigned',
  DEPARTED: 'departed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
});

export const DRIVER_TRIP_TYPE = Object.freeze({
  STANDARD: 'standard',
  EXECUTIVE: 'executive',
});

export const PICKUP_CANCELLATION_STATUS = Object.freeze({
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
});

export const SHIPMENT_STATUS = Object.freeze({
  PENDING: 'pending',
  BOXED: 'boxed',
  READY_FOR_PICKUP: 'ready_for_pickup',
  ON_THE_WAY: 'on_the_way',
  AT_TRANSIT: 'at_transit',
  AT_DESTINATION: 'at_destination',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
});

export const SHIPMENT_CATEGORY = Object.freeze({
  DOCUMENT: 'document',
  GOODS: 'goods',
});

export const BOX_SHIPMENT_SOURCE = Object.freeze({
  PIC: 'pic',
  SYSTEM: 'system',
});

export const SHIPMENT_TRACKING_EVENT = Object.freeze({
  CREATED: 'created',
  BOXED: 'boxed',
  READY_FOR_PICKUP: 'ready_for_pickup',
  ON_THE_WAY: 'on_the_way',
  AT_TRANSIT: 'at_transit',
  AT_DESTINATION: 'at_destination',
  REMOVED_FROM_BOX: 'removed_from_box',
  INTERNAL_COURIER_ASSIGNED: 'internal_courier_assigned',
  HANDED_TO_RECIPIENT: 'handed_to_recipient',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  DELIVERY_FAILED: 'delivery_failed',
});

export const CODE_PREFIX = Object.freeze({
  BOX: 'BOX',
  TRIP: 'TRIP',
});

export const CODE_SEQUENCE_TYPE = Object.freeze({
  SHIPMENT: 'shipment',
  BOX: 'box',
  TRIP: 'trip',
});

export const SHIPMENT_CONFIRM_ERROR = Object.freeze({
  NOT_FOUND: 'SHIPMENT_NOT_FOUND',
  NOT_RECIPIENT: 'CONFIRM_NOT_RECIPIENT',
  ALREADY_CONFIRMED: 'SHIPMENT_ALREADY_CONFIRMED',
  CANCELLED: 'SHIPMENT_CANCELLED',

  NOT_AT_DESTINATION: 'SHIPMENT_NOT_AT_DESTINATION',
  STILL_IN_BOX: 'SHIPMENT_STILL_IN_BOX',
  IN_ACTIVE_TRIP: 'SHIPMENT_IN_ACTIVE_TRIP',
  INTERNAL_COURIER_ACTIVE: 'SHIPMENT_INTERNAL_COURIER_ACTIVE',
});

export const DRIVER_ACCESS = Object.freeze({
  EXECUTIVE_DRIVER: 'executive_driver',
});

export const COURIER_BAG_STATUS = Object.freeze({
  ASSIGNED: 'assigned',
  ACCEPTED: 'accepted',
  DELIVERING: 'delivering',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
});

export const UPDATE_STATUS = Object.freeze({
  DRAFT: 'draft',
  PUBLISHED: 'published',
  WITHDRAWN: 'withdrawn',
});

export const DEVELOPMENT_SUGGESTION_STATUS = Object.freeze({
  PENDING: 'pending',
  REVIEWED: 'reviewed',
  PLANNED: 'planned',
  CLOSED: 'closed',
});
