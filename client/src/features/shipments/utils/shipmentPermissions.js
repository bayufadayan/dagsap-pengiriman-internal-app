import {
  CANCELABLE_SHIPMENT_STATUSES,
  CONFIRMABLE_LIST_SHIPMENT_STATUSES,
  FINISHED_SHIPMENT_STATUSES,
  SHIPMENT_STATUSES,
} from "../constants/shipmentConstants";

const normalizeStatus = (shipmentOrStatus) => {
  const status =
    typeof shipmentOrStatus === "object"
      ? shipmentOrStatus?.status
      : shipmentOrStatus;

  return String(status || "").toLowerCase();
};

export function canCancelShipment(shipmentOrStatus) {
  return CANCELABLE_SHIPMENT_STATUSES.includes(
    normalizeStatus(shipmentOrStatus),
  );
}

export function canShowCancelButton(shipmentOrStatus) {
  return ![
    SHIPMENT_STATUSES.CANCELLED,
    SHIPMENT_STATUSES.COMPLETED,
    SHIPMENT_STATUSES.CONFIRMED,
    SHIPMENT_STATUSES.DELIVERED,
    SHIPMENT_STATUSES.RETURNING,
    SHIPMENT_STATUSES.RETURN_REQUESTED,
  ].includes(normalizeStatus(shipmentOrStatus));
}

export function canConfirmIncomingShipment(shipment) {
  if (!shipment) return false;

  return ![
    SHIPMENT_STATUSES.COMPLETED,
    SHIPMENT_STATUSES.CANCELLED,
  ].includes(normalizeStatus(shipment));
}

export function canConfirmShipmentFromList(shipment) {
  return CONFIRMABLE_LIST_SHIPMENT_STATUSES.includes(
    normalizeStatus(shipment),
  );
}

export function canCreateReturnShipment(shipment) {
  if (!shipment?.is_round_trip) return false;

  return ![
    SHIPMENT_STATUSES.CANCELLED,
    SHIPMENT_STATUSES.RETURNING,
  ].includes(normalizeStatus(shipment));
}

export function canShowReturnAction(shipment) {
  return shipment?.is_round_trip === true;
}

export function isFinishedShipment(shipment) {
  return FINISHED_SHIPMENT_STATUSES.includes(normalizeStatus(shipment));
}
