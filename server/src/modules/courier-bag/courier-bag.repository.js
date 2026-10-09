import { Op } from 'sequelize';

import db from '#database/models/index';
import { COURIER_BAG_STATUS } from '#shared/constants/enum.constants';

const { CourierBag } = db;

export const findActiveByShipmentIdsForUpdate = (shipmentIds, transaction) => {
  return CourierBag.findAll({
    where: {
      shipment_id: {
        [Op.in]: shipmentIds,
      },
      removed_at: null,
    },

    attributes: ['id', 'courier_id', 'shipment_id', 'status'],

    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const bulkAssignShipmentsToCourier = (rows, transaction) => {
  return CourierBag.bulkCreate(
    rows.map((row) => ({
      courier_id: row.courier_id,
      shipment_id: row.shipment_id,
      status: COURIER_BAG_STATUS.ASSIGNED,
    })),
    {
      transaction,
    }
  );
};

export const cancelActiveByShipmentId = (shipmentId, cancelledAt, transaction) => {
  return CourierBag.update(
    {
      status: COURIER_BAG_STATUS.CANCELLED,
      cancelled_at: cancelledAt,
      removed_at: cancelledAt,
    },
    {
      where: {
        shipment_id: shipmentId,
        removed_at: null,
      },
      transaction,
    }
  );
};
