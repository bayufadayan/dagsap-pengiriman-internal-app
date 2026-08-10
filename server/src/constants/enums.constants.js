export const LOCATION_TYPE = Object.freeze({
  OFFICE: 'office',
  FACTORY: 'factory',
  OTHER: 'other',
});

export const LOCATION_FLOW_TYPE = Object.freeze({
  STANDARD: 'standard',
  PIC_LESS: 'pic_less',
});

export const LOCATION_PICKUP_ASSIGNMENT_MODE = Object.freeze({
  PIC_ASSIGNED: 'pic_assigned',
  DRIVER_SELF_SERVICE: 'DRIVER_SELF_SERVICE',
});

export const PICKUP_ASSIGNMENT_MODE = Object.freeze({
  PIC_ASSIGNED: 'pic_assigned',
  DRIVER_SELF_SERVICE: 'driver_self_service',
});

export const ROLE = Object.freeze({
  USER: 'user',
  DRIVER: 'driver',
  PIC: 'pic',
  SUPER_ADMIN: 'super_admin',
});

export const BOXES_STATUS = Object.freeze({
  OPEN: 'open',
  LOCKED: 'locked',
  PICKED_UP: 'picked_up',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
});

export const DRIVER_TRIP_STATUS = Object.freeze({
  PREPARING: 'preparing',
  DEPARTED: 'departed',
  ARRIVED: 'arrived',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
});

export const SHIPMENT_STATUS = Object.freeze({
  PENDING: 'pending',
  AT_ORIGIN: 'at_origin',
  BOXED: 'boxed',
  READY_FOR_PICKUP: 'ready_for_pickup',
  PICKED_UP: 'picked_up',
  IN_TRANSIT: 'in_transit',
  AT_LOCATION: 'at_location',
  DELIVERED: 'delivered',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  RETURN_REQUESTED: 'return_requested',
  RETURNING: 'returning',
  CANCELLED: 'cancelled',
});

export const SHIPMENT_CATEGORY = Object.freeze({
  DOCUMENT: 'document',
  GOODS: 'goods',
});

export const BOX_SHIPMENT_STATUS = Object.freeze({
  PIC_SCAN: 'pic_scan',
  DRIVER_MANUAL: 'driver_manual',
  SYSTEM: 'system',
});

export const SHIPMENT_TRACKING_EVENT_TYPE = Object.freeze({
  CREATED: 'created',
  SCANNED_BY_ORIGIN_PIC: 'scanned_by_origin_pic',
  ADDED_TO_BOX: 'added_to_box',
  RE_ADDED_TO_BOX: 're_added_to_box',
  BOX_LOCKED: 'box_locked',
  PICKUP_SCANNED_BY_DRIVER: 'pickup_scanned_by_driver',
  DRIVER_DESTINATION_SET: 'driver_destination_set',
  DEPARTED: 'departed',
  ARRIVED_AT_LOCATION: 'arrived_at_location',
  SCANNED_BY_PIC_AT_LOCATION: 'scanned_by_pic_at_location',
  SORTED_AT_LOCATION: 'sorted_at_location',
  FORWARDED_TO_NEXT_BOX: 'forwarded_to_next_box',
  ARRIVED_AT_DESTINATION: 'arrived_at_destination',
  HANDED_TO_RECIPIENT: 'handed_to_recipient',
  CONFIRMED_BY_RECIPIENT: 'confirmed_by_recipient',
  RETURN_REQUESTED: 'return_requested',
  RETURN_SHIPMENT_CREATED: 'return_shipment_created',
  COMPLAINT_CREATED: 'complaint_created',
  STATUS_CHANGED: 'status_changed',
  CANCELLED: 'cancelled',
});

export const COMPLAINT_STATUS = Object.freeze({
  OPEN: 'open',
  IN_REVIEW: 'in_review',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
  REJECTED: 'rejected',
});

export const NOTIFICATION_LOG_TYPE = Object.freeze({
  SHIPMENT: 'shipment',
  COMPLAINT: 'complaint',
  ROUND_TRIP: 'round_trip',
  SYSTEM: 'system',
});

// ---

export const CODE_PREFIX = Object.freeze({
  BOX: 'BOX',
  SHIPMENT: 'SPID',
  COMPLAINT: 'CMP',
  TRIP: 'TRIP',
});

export const CODE_SEQUENCE_TYPE = Object.freeze({
  SHIPMENT: 'shipment',
  BOX: 'box',
  TRIP: 'trip',
});
