/**
 * Function List
 * - assignShipmentToBox
 * - markShipmentsReadyForPickup
 * - markShipmentsBoxed
 * - releaseShipmentFromBox
 * - markShipmentsArrived
 * - markShipmentsOnTheWay
 * - releaseShipmentsFromBox
 * - moveShipmentsToReplacementBox
 * - assignShipmentsToBox
 * - unloadShipmentFromBox
 * - forwardShipmentToBox
 * - entrustShipmentToCourier
 */
import { Op } from 'sequelize';

import db from '#database/models/index';
import { SHIPMENT_STATUS } from '#shared/constants/enum.constants';

const { Shipment } = db;

export const assignShipmentToBox = (shipmentId, boxId, transaction) => {
  return Shipment.update(
    {
      current_box_id: boxId,
      status: SHIPMENT_STATUS.BOXED,
    },
    {
      where: {
        id: shipmentId,
        current_box_id: null,
        status: SHIPMENT_STATUS.PENDING,
      },
      transaction,
    }
  );
};

export const markShipmentsReadyForPickup = (shipmentIds, boxId, transaction) => {
  return Shipment.update(
    {
      status: SHIPMENT_STATUS.READY_FOR_PICKUP,
    },
    {
      where: {
        id: {
          [Op.in]: shipmentIds,
        },
        current_box_id: boxId,
        status: SHIPMENT_STATUS.BOXED,
      },
      transaction,
    }
  );
};

export const markShipmentsBoxed = (shipmentIds, boxId, transaction) => {
  return Shipment.update(
    {
      status: SHIPMENT_STATUS.BOXED,
    },
    {
      where: {
        id: {
          [Op.in]: shipmentIds,
        },
        current_box_id: boxId,
        status: SHIPMENT_STATUS.READY_FOR_PICKUP,
      },
      transaction,
    }
  );
};

export const releaseShipmentFromBox = (shipmentId, boxId, status, transaction) => {
  return Shipment.update(
    {
      current_box_id: null,
      status,
    },
    {
      where: {
        id: shipmentId,
        current_box_id: boxId,
        status: SHIPMENT_STATUS.BOXED,
      },
      transaction,
    }
  );
};

export const markShipmentsArrived = (
  shipmentIds,
  boxId,
  driverTripId,
  fromLocationId,
  toLocationId,
  status,
  transaction
) => {
  return Shipment.update(
    {
      current_location_id: toLocationId,
      status,
    },
    {
      where: {
        id: {
          [Op.in]: shipmentIds,
        },
        current_box_id: boxId,
        current_driver_trip_id: driverTripId,
        current_location_id: fromLocationId,
        status: SHIPMENT_STATUS.ON_THE_WAY,
      },
      transaction,
    }
  );
};

export const markShipmentsOnTheWay = (
  shipmentIds,
  boxId,
  driverTripId,
  locationId,
  transaction
) => {
  return Shipment.update(
    {
      status: SHIPMENT_STATUS.ON_THE_WAY,
      current_box_id: boxId,
      current_driver_trip_id: driverTripId,
      current_location_id: locationId,
    },
    {
      where: {
        id: {
          [Op.in]: shipmentIds,
        },
        current_box_id: boxId,
        current_driver_trip_id: null,
        current_location_id: locationId,
        status: SHIPMENT_STATUS.READY_FOR_PICKUP,
      },
      transaction,
    }
  );
};

export const releaseShipmentsFromBox = (
  shipmentIds,
  boxId,
  locationId,
  nextStatus,
  transaction
) => {
  return Shipment.update(
    {
      status: nextStatus,
      current_box_id: null,
      current_driver_trip_id: null,
      current_location_id: locationId,
    },
    {
      where: {
        id: {
          [Op.in]: shipmentIds,
        },
        current_box_id: boxId,
        current_driver_trip_id: null,
        current_location_id: locationId,
        status: SHIPMENT_STATUS.READY_FOR_PICKUP,
      },
      transaction,
    }
  );
};

export const moveShipmentsToReplacementBox = (
  shipmentIds,
  sourceBoxId,
  replacementBoxId,
  locationId,
  transaction
) => {
  return Shipment.update(
    {
      status: SHIPMENT_STATUS.BOXED,
      current_box_id: replacementBoxId,
      current_driver_trip_id: null,
      current_location_id: locationId,
    },
    {
      where: {
        id: {
          [Op.in]: shipmentIds,
        },
        current_box_id: sourceBoxId,
        current_driver_trip_id: null,
        current_location_id: locationId,
        status: SHIPMENT_STATUS.READY_FOR_PICKUP,
      },
      transaction,
    }
  );
};

export const assignShipmentsToBox = (shipmentIds, boxId, transaction) => {
  return Shipment.update(
    {
      current_box_id: boxId,
      status: SHIPMENT_STATUS.BOXED,
    },
    {
      where: {
        id: {
          [Op.in]: shipmentIds,
        },
        current_box_id: null,
        current_driver_trip_id: null,
        status: {
          [Op.in]: [SHIPMENT_STATUS.PENDING, SHIPMENT_STATUS.AT_TRANSIT],
        },
      },
      transaction,
    }
  );
};

export const unloadShipmentFromBox = (
  shipmentId,
  boxId,
  driverTripId,
  locationId,
  status,
  transaction
) => {
  return Shipment.update(
    {
      current_box_id: null,
      current_driver_trip_id: null,
      current_location_id: locationId,
      status,
    },
    {
      where: {
        id: shipmentId,
        current_box_id: boxId,
        current_driver_trip_id: driverTripId,
      },
      transaction,
    }
  );
};

export const forwardShipmentToBox = (
  shipmentId,
  sourceBoxId,
  sourceDriverTripId,
  targetBoxId,
  locationId,
  transaction
) => {
  return Shipment.update(
    {
      current_box_id: targetBoxId,
      current_driver_trip_id: null,
      current_location_id: locationId,
      status: SHIPMENT_STATUS.BOXED,
    },
    {
      where: {
        id: shipmentId,
        current_box_id: sourceBoxId,
        current_driver_trip_id: sourceDriverTripId,
        status: SHIPMENT_STATUS.AT_TRANSIT,
      },
      transaction,
    }
  );
};

export const entrustShipmentToCourier = (
  shipmentId,
  boxId,
  driverTripId,
  locationId,
  transaction
) => {
  return Shipment.update(
    {
      current_box_id: null,
      current_driver_trip_id: null,
      current_location_id: locationId,
      status: SHIPMENT_STATUS.AT_DESTINATION,
    },
    {
      where: {
        id: shipmentId,
        current_box_id: boxId,
        current_driver_trip_id: driverTripId,
        current_location_id: locationId,
        status: SHIPMENT_STATUS.AT_DESTINATION,
      },
      transaction,
    }
  );
};
