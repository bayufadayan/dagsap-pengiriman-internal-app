import { Op } from 'sequelize';

import {
  COMPLAINT_STATUS,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT_TYPE,
} from '#constants/enums.constants';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';

import {
  complaintDetailInclude,
  deliveryProofInclude,
} from '../shipment.includes.js';

const {
  sequelize,
  Shipment,
  ShipmentTracking,
  Complaint,
  DeliveryProof,
} = db;

/**
 * Functions:
 * - findShipmentOrFail
 * - assertComplaintCanBeCreated
 * - createComplaintService
 * - createDeliveryProofService
 */

// ======================================================
// PRIVATE HELPERS
// ======================================================

const findShipmentOrFail = async (shipmentId, options = {}) => {
  const shipment = await Shipment.findByPk(shipmentId, options);

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return shipment;
};

const assertComplaintCanBeCreated = async (shipment) => {
  if (shipment.status === SHIPMENT_STATUS.CANCELLED) {
    throw new AppError(
      'Tidak bisa membuat komplain untuk shipment yang sudah dibatalkan',
      409
    );
  }

  const activeComplaint = await Complaint.findOne({
    where: {
      shipment_id: shipment.id,
      status: {
        [Op.in]: [
          COMPLAINT_STATUS.OPEN,
          COMPLAINT_STATUS.IN_REVIEW,
        ],
      },
    },
  });

  if (activeComplaint) {
    throw new AppError(
      'Sudah ada komplain aktif untuk shipment ini. Selesaikan komplain sebelumnya terlebih dahulu',
      409
    );
  }
};

// ======================================================
// COMPLAINT WORKFLOW
// ======================================================

export const createComplaintService = async (
  shipmentId,
  userId,
  payload
) => {
  const shipment = await findShipmentOrFail(shipmentId);

  await assertComplaintCanBeCreated(shipment);

  const complaint = await sequelize.transaction(async (transaction) => {
    const newComplaint = await Complaint.create(
      {
        shipment_id: shipmentId,
        reported_by_id: userId,
        assigned_to_id: null,
        description: payload.description,
        status: COMPLAINT_STATUS.OPEN,
      },
      { transaction }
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
      { transaction }
    );

    return newComplaint;
  });

  return Complaint.findByPk(complaint.id, {
    include: complaintDetailInclude,
  });
};

// ======================================================
// DELIVERY PROOF WORKFLOW
// ======================================================

export const createDeliveryProofService = async (
  shipmentId,
  userId,
  payload
) => {
  await findShipmentOrFail(shipmentId, {
    attributes: ['id'],
  });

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
