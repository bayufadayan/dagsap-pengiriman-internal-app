import { Op } from 'sequelize';

import {
  BOXES_STATUS,
  CODE_PREFIX,
  CODE_SEQUENCE_TYPE,
  ROLE,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT_TYPE,
} from '#constants/enums.constants';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';
import { getNextCodeSequence } from '#services/code-sequence.service';
import generateCode from '#utils/code-generator';

import {
  buildShipmentItemRows,
  findShipmentDetail,
  getOperationalDate,
  validateActiveRecord,
} from '../shipment.helpers.js';
import { userSafeAttributes } from '../shipment.includes.js';

const {
  sequelize,
  Shipment,
  User,
  Location,
  Box,
  ShipmentItem,
  ShipmentTracking,
  BoxShipment,
} = db;

const RETURNABLE_SHIPMENT_STATUSES = [
  SHIPMENT_STATUS.AT_LOCATION,
  SHIPMENT_STATUS.DELIVERED,
  SHIPMENT_STATUS.CONFIRMED,
  SHIPMENT_STATUS.COMPLETED,
];

/**
 * Functions:
 * - validateShipmentForConfirmation
 * - findConfirmationActor
 * - canConfirmShipment
 * - findActiveBoxShipment
 * - validateBoxCanReleaseShipment
 * - validateParentShipmentForReturn
 * - assertNoActiveReturnShipment
 * - createReturnShipmentRecord
 * - createReturnShipmentTracking
 * - confirmShipmentReceivedService
 * - cancelShipmentService
 * - createReturnShipmentService
 * - completeShipmentByAdminService
 */

// ======================================================
// CONFIRMATION HELPERS
// ======================================================

const validateShipmentForConfirmation = (shipment) => {
  if (shipment.status === SHIPMENT_STATUS.COMPLETED) {
    throw new AppError(
      'Shipment sudah selesai dan tidak bisa dikonfirmasi ulang',
      409
    );
  }

  if (shipment.status === SHIPMENT_STATUS.CANCELLED) {
    throw new AppError(
      'Shipment sudah dibatalkan dan tidak bisa dikonfirmasi diterima',
      409
    );
  }

  if (shipment.current_location_id !== shipment.destination_location_id) {
    throw new AppError('Shipment belum berada di lokasi tujuan', 400);
  }

  if (shipment.current_box_id !== null) {
    throw new AppError('Shipment masih berada di dalam box aktif', 400);
  }

  if (shipment.current_driver_trip_id !== null) {
    throw new AppError('Shipment masih berada dalam trip driver aktif', 400);
  }
};

const findConfirmationActor = async (userId, transaction) => {
  const actor = await User.findOne({
    where: {
      id: userId,
      is_active: true,
    },
    attributes: userSafeAttributes,
    transaction,
  });

  if (!actor) {
    throw new AppError('User login tidak ditemukan atau tidak aktif', 401);
  }

  return actor;
};

const canConfirmShipment = (shipment, actor) =>
  actor.role === ROLE.SUPER_ADMIN ||
  (shipment.recipient_id && shipment.recipient_id === actor.id) ||
  (actor.role === ROLE.PIC &&
    actor.default_location_id &&
    actor.default_location_id === shipment.destination_location_id);

// ======================================================
// CANCELLATION HELPERS
// ======================================================

const findActiveBoxShipment = (shipmentId, transaction) =>
  BoxShipment.findOne({
    where: {
      shipment_id: shipmentId,
      removed_at: null,
    },
    include: [
      {
        model: Box,
        as: 'box',
        attributes: [
          'id',
          'code',
          'status',
          'location_id',
          'locked_at',
          'picked_up_at',
        ],
        required: true,
      },
    ],
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

const validateBoxCanReleaseShipment = (activeBoxShipment) => {
  if (!activeBoxShipment) {
    return;
  }

  const { box } = activeBoxShipment;

  if (box.status !== BOXES_STATUS.OPEN || box.locked_at || box.picked_up_at) {
    throw new AppError(
      'Shipment sudah berada di box yang terkunci atau sudah dipickup, sehingga tidak bisa dibatalkan',
      409
    );
  }
};

// ======================================================
// RETURN HELPERS
// ======================================================

const validateParentShipmentForReturn = (parentShipment) => {
  if (!parentShipment.is_round_trip) {
    throw new AppError('Shipment ini bukan round trip', 400);
  }

  if (parentShipment.status === SHIPMENT_STATUS.CANCELLED) {
    throw new AppError('Shipment utama sudah dibatalkan', 409);
  }

  if (!RETURNABLE_SHIPMENT_STATUSES.includes(parentShipment.status)) {
    throw new AppError(
      'Shipment utama belum sampai di tujuan. Return shipment hanya bisa dibuat setelah shipment tiba',
      409
    );
  }
};

const assertNoActiveReturnShipment = async (parentShipmentId, transaction) => {
  const existingReturn = await Shipment.findOne({
    where: {
      parent_shipment_id: parentShipmentId,
      status: {
        [Op.ne]: SHIPMENT_STATUS.CANCELLED,
      },
    },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (existingReturn) {
    throw new AppError('Return shipment untuk pengiriman ini sudah ada', 409);
  }
};

const createReturnShipmentRecord = ({
  code,
  parentShipment,
  payload,
  userId,
  transaction,
}) =>
  Shipment.create(
    {
      code,
      created_by_id: userId,
      sender_id: null,
      sender_name: payload.sender_name || parentShipment.recipient_name,
      sender_phone:
        payload.sender_phone || parentShipment.recipient_phone || null,
      recipient_id: null,
      recipient_name: payload.recipient_name || parentShipment.sender_name,
      recipient_phone:
        payload.recipient_phone || parentShipment.sender_phone || null,
      origin_location_id: parentShipment.destination_location_id,
      destination_location_id: parentShipment.origin_location_id,
      current_location_id: parentShipment.destination_location_id,
      current_box_id: null,
      current_driver_trip_id: null,
      status: SHIPMENT_STATUS.PENDING,
      is_round_trip: false,
      parent_shipment_id: parentShipment.id,
      notes: payload.notes || null,
    },
    { transaction }
  );

const createReturnShipmentTracking = ({
  returnShipment,
  parentShipment,
  payload,
  userId,
  transaction,
}) =>
  ShipmentTracking.create(
    {
      shipment_id: returnShipment.id,
      box_id: null,
      driver_trip_id: null,
      location_id: parentShipment.destination_location_id,
      from_location_id: null,
      to_location_id: parentShipment.origin_location_id,
      actor_id: userId,
      event_type: SHIPMENT_TRACKING_EVENT_TYPE.RETURN_SHIPMENT_CREATED,
      shipment_status: SHIPMENT_STATUS.PENDING,
      notes: payload.notes || 'Return shipment dibuat',
      metadata: {
        return_shipment_code: returnShipment.code,
        parent_shipment_code: parentShipment.code,
        is_round_trip_return: true,
      },
    },
    { transaction }
  );

// ======================================================
// CONFIRMATION WORKFLOW
// ======================================================

export const confirmShipmentReceivedService = async (
  id,
  userId,
  payload = {}
) => {
  await sequelize.transaction(async (transaction) => {
    const shipment = await Shipment.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!shipment) {
      throw new AppError('Shipment tidak ditemukan', 404);
    }

    validateShipmentForConfirmation(shipment);

    const actor = await findConfirmationActor(userId, transaction);

    if (!canConfirmShipment(shipment, actor)) {
      throw new AppError(
        'Anda tidak berhak mengonfirmasi penerimaan shipment ini',
        403
      );
    }

    const confirmedAt = new Date();

    await shipment.update(
      {
        status: SHIPMENT_STATUS.COMPLETED,
        confirmed_at: confirmedAt,
        completed_at: confirmedAt,
      },
      { transaction }
    );

    await ShipmentTracking.create(
      {
        shipment_id: shipment.id,
        box_id: null,
        driver_trip_id: null,
        location_id: shipment.destination_location_id,
        from_location_id: null,
        to_location_id: null,
        actor_id: userId,
        event_type: SHIPMENT_TRACKING_EVENT_TYPE.CONFIRMED_BY_RECIPIENT,
        shipment_status: SHIPMENT_STATUS.COMPLETED,
        notes: payload.notes || 'Shipment dikonfirmasi diterima',
        metadata: {
          confirmed_by_role: actor.role,
        },
      },
      { transaction }
    );
  });

  return findShipmentDetail(id);
};

// ======================================================
// CANCELLATION WORKFLOW
// ======================================================

export const cancelShipmentService = async (shipmentId, userId, payload) => {
  const cancelledShipmentId = await sequelize.transaction(
    async (transaction) => {
      const shipment = await Shipment.findByPk(shipmentId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!shipment) {
        throw new AppError('Shipment tidak ditemukan', 404);
      }

      if (shipment.status === SHIPMENT_STATUS.COMPLETED) {
        throw new AppError(
          'Shipment yang sudah complete tidak bisa dibatalkan. Gunakan complaint atau return shipment',
          409
        );
      }

      const activeBoxShipment = await findActiveBoxShipment(
        shipment.id,
        transaction
      );

      validateBoxCanReleaseShipment(activeBoxShipment);

      const cancelledAt = new Date();

      if (activeBoxShipment) {
        await activeBoxShipment.update(
          {
            removed_at: cancelledAt,
          },
          { transaction }
        );
      }

      const previousStatus = shipment.status;
      const previousBoxId = shipment.current_box_id;

      await shipment.update(
        {
          status: SHIPMENT_STATUS.CANCELLED,
          cancelled_at: cancelledAt,
          current_box_id: null,
          current_driver_trip_id: null,
        },
        { transaction }
      );

      await ShipmentTracking.create(
        {
          shipment_id: shipment.id,
          box_id: previousBoxId,
          driver_trip_id: null,
          location_id: shipment.current_location_id,
          from_location_id: null,
          to_location_id: shipment.destination_location_id,
          actor_id: userId,
          event_type: SHIPMENT_TRACKING_EVENT_TYPE.CANCELLED,
          shipment_status: SHIPMENT_STATUS.CANCELLED,
          notes: payload.reason,
          metadata: {
            reason: payload.reason,
            previous_status: previousStatus,
            removed_from_box: Boolean(activeBoxShipment),
          },
        },
        { transaction }
      );

      return shipment.id;
    }
  );

  return findShipmentDetail(cancelledShipmentId);
};

// ======================================================
// RETURN WORKFLOW
// ======================================================

export const createReturnShipmentService = async (
  shipmentId,
  userId,
  payload
) => {
  const returnShipmentId = await sequelize.transaction(async (transaction) => {
    const parentShipment = await Shipment.findByPk(shipmentId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!parentShipment) {
      throw new AppError('Shipment tidak ditemukan', 404);
    }

    validateParentShipmentForReturn(parentShipment);

    await assertNoActiveReturnShipment(parentShipment.id, transaction);

    const originLocation = await validateActiveRecord(
      Location,
      parentShipment.destination_location_id,
      'Lokasi asal',
      { transaction }
    );

    const operationalDate = getOperationalDate();
    const sequenceNumber = await getNextCodeSequence({
      entityType: CODE_SEQUENCE_TYPE.SHIPMENT,
      locationId: originLocation.id,
      sequenceDate: operationalDate,
      transaction,
    });

    const code = generateCode(
      CODE_PREFIX.SHIPMENT,
      originLocation,
      operationalDate,
      sequenceNumber
    );
    const returnShipment = await createReturnShipmentRecord({
      code,
      parentShipment,
      payload,
      userId,
      transaction,
    });

    if (payload.items?.length) {
      await ShipmentItem.bulkCreate(
        buildShipmentItemRows(returnShipment.id, payload.items),
        { transaction }
      );
    }

    await createReturnShipmentTracking({
      returnShipment,
      parentShipment,
      payload,
      userId,
      transaction,
    });

    return returnShipment.id;
  });

  return findShipmentDetail(returnShipmentId);
};

export const completeShipmentByAdminService = async (
  shipmentId,
  userId,
  payload = {}
) => {
  await sequelize.transaction(async (transaction) => {
    const shipment = await Shipment.findByPk(shipmentId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!shipment) {
      throw new AppError('Shipment tidak ditemukan', 404);
    }

    if (shipment.status === SHIPMENT_STATUS.COMPLETED) {
      throw new AppError('Shipment sudah selesai', 409);
    }

    if (shipment.status === SHIPMENT_STATUS.CANCELLED) {
      throw new AppError(
        'Shipment yang sudah dibatalkan tidak dapat diselesaikan',
        409
      );
    }

    const previousStatus = shipment.status;
    const completedAt = new Date();

    await shipment.update(
      {
        status: SHIPMENT_STATUS.COMPLETED,
        completed_at: completedAt,
      },
      { transaction }
    );

    await ShipmentTracking.create(
      {
        shipment_id: shipment.id,

        box_id: shipment.current_box_id || null,
        driver_trip_id: shipment.current_driver_trip_id || null,

        location_id: shipment.current_location_id || null,
        from_location_id: null,
        to_location_id: shipment.destination_location_id || null,

        actor_id: userId,

        event_type: SHIPMENT_TRACKING_EVENT_TYPE.CONFIRMED_BY_RECIPIENT,
        shipment_status: SHIPMENT_STATUS.COMPLETED,

        notes: payload.notes || 'Shipment diselesaikan oleh admin',

        metadata: {
          action: 'completed_by_admin',
          previous_status: previousStatus,
          completed_by: userId,
        },
      },
      { transaction }
    );
  });

  return findShipmentDetail(shipmentId);
};
