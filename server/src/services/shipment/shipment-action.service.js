import db from '#database/models/index';
import { Op } from 'sequelize';
import { AppError } from '#errors/app.error';

import { findShipmentDetail, sanitizePayload } from './shipment.helpers.js';
import {
  complaintDetailInclude,
  deliveryProofInclude,
  deliveryProofUploaderInclude,
  shipmentDetailIncludeWithoutTracking,
  userSafeAttributes,
} from './shipment.includes.js';
import {
  BOXES_STATUS,
  COMPLAINT_STATUS,
  ROLE,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT_TYPE,
} from '#constants/enums.constants';

const {
  sequelize,
  Shipment,
  User,
  Box,
  ShipmentTracking,
  DeliveryProof,
  Complaint,
  BoxShipment,
} = db;

/**
 * Functions:
 * - updateShipmentByIdService
 * - confirmShipmentReceivedService
 * - cancelShipmentService
 * - deleteShipmentByIdService
 * - createComplaintService
 * - getDeliveryProofsByShipmentService
 * - createDeliveryProofService
 */

export const updateShipmentByIdService = async (id, payload) => {
  const shipment = await Shipment.findByPk(id);

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  await shipment.update(sanitizePayload(payload));

  const updatedShipment = await Shipment.findByPk(id, {
    include: shipmentDetailIncludeWithoutTracking,
    distinct: true,
  });

  if (!updatedShipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return updatedShipment;
};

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

    const canConfirm =
      actor.role === ROLE.SUPER_ADMIN ||
      (shipment.recipient_id && shipment.recipient_id === actor.id) ||
      (actor.role === ROLE.PIC &&
        actor.default_location_id &&
        actor.default_location_id === shipment.destination_location_id);

    if (!canConfirm) {
      throw new AppError(
        'Anda tidak berhak mengonfirmasi penerimaan shipment ini',
        403
      );
    }

    const now = new Date();

    await shipment.update(
      {
        status: SHIPMENT_STATUS.COMPLETED,
        confirmed_at: now,
        completed_at: now,
      },
      {
        transaction,
      }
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
      {
        transaction,
      }
    );
  });

  return findShipmentDetail(id);
};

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

      const activeBoxShipment = await BoxShipment.findOne({
        where: {
          shipment_id: shipment.id,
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

      const cancelledAt = new Date();

      if (activeBoxShipment) {
        const { box } = activeBoxShipment;

        if (
          box.status !== BOXES_STATUS.OPEN ||
          box.locked_at ||
          box.picked_up_at
        ) {
          throw new AppError(
            'Shipment sudah berada di box yang terkunci atau sudah dipickup, sehingga tidak bisa dibatalkan',
            409
          );
        }

        await activeBoxShipment.update(
          {
            removed_at: cancelledAt,
          },
          {
            transaction,
          }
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
        {
          transaction,
        }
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
        {
          transaction,
        }
      );

      return shipment.id;
    }
  );

  return findShipmentDetail(cancelledShipmentId);
};

export const deleteShipmentByIdService = async (id) => {
  const shipment = await Shipment.findByPk(id);

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  try {
    await shipment.destroy();
    return true;
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      throw new AppError(
        'Shipment tidak dapat dihapus karena masih digunakan oleh data lain',
        409
      );
    }

    throw error;
  }
};

export const createComplaintService = async (shipmentId, userId, payload) => {
  const shipment = await Shipment.findByPk(shipmentId);

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  if (shipment.status === SHIPMENT_STATUS.CANCELLED) {
    throw new AppError(
      'Tidak bisa membuat komplain untuk shipment yang sudah dibatalkan',
      409
    );
  }

  const activeComplaint = await Complaint.findOne({
    where: {
      shipment_id: shipmentId,
      status: {
        [Op.in]: [COMPLAINT_STATUS.OPEN, COMPLAINT_STATUS.IN_REVIEW],
      },
    },
  });

  if (activeComplaint) {
    throw new AppError(
      'Sudah ada komplain aktif untuk shipment ini. Selesaikan komplain sebelumnya terlebih dahulu',
      409
    );
  }

  const complaint = await sequelize.transaction(async (transaction) => {
    const newComplaint = await Complaint.create(
      {
        shipment_id: shipmentId,
        reported_by_id: userId,
        assigned_to_id: null,
        description: payload.description,
        status: COMPLAINT_STATUS.OPEN,
      },
      {
        transaction,
      }
    );

    await ShipmentTracking.create(
      {
        shipment_id: shipmentId,
        box_id: null,
        driver_trip_id: null,
        location_id: shipment.current_location_id || null,
        from_location_id: null,
        to_location_id: null,
        actor_id: userId,
        event_type: SHIPMENT_TRACKING_EVENT_TYPE.COMPLAINT_CREATED,
        shipment_status: shipment.status,
        notes: payload.description,
        metadata: {
          complaint_id: newComplaint.id,
          shipment_status_at_complaint: shipment.status,
        },
      },
      {
        transaction,
      }
    );

    return newComplaint;
  });

  return Complaint.findByPk(complaint.id, {
    include: complaintDetailInclude,
  });
};

export const getDeliveryProofsByShipmentService = async (shipmentId) => {
  const shipment = await Shipment.findByPk(shipmentId, {
    attributes: ['id', 'code'],
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return DeliveryProof.findAll({
    where: {
      shipment_id: shipmentId,
    },
    include: deliveryProofUploaderInclude,
    order: [['created_at', 'DESC']],
  });
};

export const createDeliveryProofService = async (
  shipmentId,
  userId,
  payload
) => {
  const shipment = await Shipment.findByPk(shipmentId, {
    attributes: ['id'],
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  const deliveryProof = await DeliveryProof.create({
    shipment_id: shipmentId,
    uploaded_by_id: userId,
    file_url: payload.file_url,
    notes: payload.notes || null,
  });

  return DeliveryProof.findByPk(deliveryProof.id, {
    include: deliveryProofInclude,
  });
};
