import { Op } from 'sequelize';

import {
  CODE_PREFIX,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT_TYPE,
} from '#constants/enums.constants';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';
import generateCode from '#utils/code-generator';
import generateAndSaveQRCode from '#utils/qr-code-generator';

import {
  buildShipmentItemRows,
  getOperationalDate,
  validateActiveRecord,
} from './shipment.helpers.js';
import {
  shipmentDetailInclude,
  shipmentDetailOrder,
  shipmentListInclude,
} from './shipment.includes.js';

const { sequelize, Shipment, Location, ShipmentItem, ShipmentTracking } = db;

/**
 * Functions:
 * - findReturnShipmentDetail
 * - getReturnShipmentsService
 * - createReturnShipmentService
 */

const findReturnShipmentDetail = async (shipmentId) => {
  const shipment = await Shipment.findByPk(shipmentId, {
    include: shipmentDetailInclude,
    distinct: true,
    order: shipmentDetailOrder,
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return shipment;
};

export const getReturnShipmentsService = async (shipmentId) => {
  const parentShipment = await Shipment.findByPk(shipmentId, {
    attributes: ['id', 'code'],
  });

  if (!parentShipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return Shipment.findAll({
    where: { parent_shipment_id: shipmentId },
    include: shipmentListInclude,
    order: [['created_at', 'DESC']],
  });
};

export const createReturnShipmentService = async (shipmentId, userId, payload) => {
  const returnShipmentId = await sequelize.transaction(async (transaction) => {
    const parentShipment = await Shipment.findByPk(shipmentId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!parentShipment) {
      throw new AppError('Shipment tidak ditemukan', 404);
    }

    if (!parentShipment.is_round_trip) {
      throw new AppError('Shipment ini bukan round trip', 400);
    }

    if (parentShipment.status === SHIPMENT_STATUS.CANCELLED) {
      throw new AppError('Shipment utama sudah dibatalkan', 409);
    }

    const validStatuses = [
      SHIPMENT_STATUS.AT_LOCATION,
      SHIPMENT_STATUS.DELIVERED,
      SHIPMENT_STATUS.CONFIRMED,
      SHIPMENT_STATUS.COMPLETED,
    ];

    if (!validStatuses.includes(parentShipment.status)) {
      throw new AppError(
        'Shipment utama belum sampai di tujuan. Return shipment hanya bisa dibuat setelah shipment tiba',
        409
      );
    }

    const existingReturn = await Shipment.findOne({
      where: {
        parent_shipment_id: parentShipment.id,
        status: { [Op.ne]: SHIPMENT_STATUS.CANCELLED },
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (existingReturn) {
      throw new AppError('Return shipment untuk pengiriman ini sudah ada', 409);
    }

    const originLocation = await validateActiveRecord(
      Location,
      parentShipment.destination_location_id,
      'Lokasi asal',
      { transaction }
    );

    const shipmentDate = getOperationalDate();
    const code = generateCode(CODE_PREFIX.SHIPMENT, originLocation, shipmentDate);
    const img_qrcode_url = await generateAndSaveQRCode(code);

    const returnShipment = await Shipment.create(
      {
        code,
        created_by_id: userId,
        sender_id: null,
        sender_name: payload.sender_name || parentShipment.recipient_name,
        sender_phone: payload.sender_phone || parentShipment.recipient_phone || null,
        recipient_id: null,
        recipient_name: payload.recipient_name || parentShipment.sender_name,
        recipient_phone: payload.recipient_phone || parentShipment.sender_phone || null,
        origin_location_id: parentShipment.destination_location_id,
        destination_location_id: parentShipment.origin_location_id,
        current_location_id: parentShipment.destination_location_id,
        current_box_id: null,
        current_driver_trip_id: null,
        status: SHIPMENT_STATUS.PENDING,
        is_round_trip: false,
        parent_shipment_id: parentShipment.id,
        img_qrcode_url,
        notes: payload.notes || null,
      },
      { transaction }
    );

    if (payload.items?.length) {
      await ShipmentItem.bulkCreate(buildShipmentItemRows(returnShipment.id, payload.items), {
        transaction,
      });
    }

    await ShipmentTracking.create(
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
          return_shipment_code: code,
          parent_shipment_code: parentShipment.code,
          is_round_trip_return: true,
        },
      },
      { transaction }
    );

    return returnShipment.id;
  });

  return findReturnShipmentDetail(returnShipmentId);
};
