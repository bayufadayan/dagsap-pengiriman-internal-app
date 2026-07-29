import { Op } from 'sequelize';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';
import {
  BOXES_STATUS,
  CODE_PREFIX,
  CODE_SEQUENCE_TYPE,
  COMPLAINT_STATUS,
  ROLE,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT_TYPE,
} from '#constants/enums.constants';  
import {
  createBoxService,
  getOpenBoxService,
  scanShipmentToBoxService,
} from '#services/box.service';
import { getNextCodeSequence } from '#services/code-sequence.service';
import generateCode from '#utils/code-generator';
import generateAndSaveQRCode from '#utils/qr-code-generator';

import { buildShipmentWhere, validateActiveRecord } from './shipment.helpers.js';
import {
  shipmentDetailInclude,
  shipmentListInclude,
  trackingTimelineInclude,
  userSafeAttributes,
} from './shipment.includes.js';

const {
  sequelize,
  Shipment,
  User,
  Location,
  Box,
  ShipmentItem,
  ShipmentTracking,
  DeliveryProof,
  Complaint,
  BoxShipment,
} = db;

// ================================================================
// SHIPMENT COLLECTION
// ================================================================

export const getAllShipmentsService = async (query) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await Shipment.findAndCountAll({
    where: buildShipmentWhere(query),
    include: shipmentListInclude,
    distinct: true,
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });

  return {
    rows,
    pagination: {
      page,
      limit,
      totalData: count,
      totalPage: Math.ceil(count / limit),
    },
  };
};

export const searchShipmentsService = (query) =>
  Shipment.findAll({
    where: buildShipmentWhere(query),
    include: shipmentListInclude,
    distinct: true,
    order: [['created_at', 'DESC']],
    limit: 10,
  });

export const getMyShipmentsService = async (userId, query) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await Shipment.findAndCountAll({
    where: {
      [Op.and]: [{ created_by_id: userId }, buildShipmentWhere(query)],
    },
    attributes: ['id', 'code', 'status', 'sender_name', 'recipient_name', 'created_at'],
    include: [
      {
        model: Location,
        as: 'originLocation',
        attributes: ['name'],
        required: false,
      },
      {
        model: Location,
        as: 'destinationLocation',
        attributes: ['name'],
        required: false,
      },
      {
        model: Location,
        as: 'currentLocation',
        attributes: ['name'],
        required: false,
      },
    ],
    distinct: true,
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });

  return {
    rows: rows.map((shipment) => {
      const shipmentData = shipment.get({ plain: true });

      return {
        id: shipmentData.id,
        code: shipmentData.code,
        status: shipmentData.status,
        sender_name: shipmentData.sender_name,
        recipient_name: shipmentData.recipient_name,
        origin_location: shipmentData.originLocation?.name ?? null,
        destination_location: shipmentData.destinationLocation?.name ?? null,
        current_location: shipmentData.currentLocation?.name ?? null,
        created_at: shipmentData.created_at,
      };
    }),
    pagination: {
      page,
      limit,
      totalData: count,
      totalPage: Math.ceil(count / limit),
    },
  };
};

export const getMyIncomingShipmentsService = async (userId, query) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await Shipment.findAndCountAll({
    where: {
      [Op.and]: [{ recipient_id: userId }, buildShipmentWhere(query)],
    },
    attributes: ['id', 'code', 'status', 'sender_name', 'recipient_name', 'created_at'],
    include: [
      {
        model: Location,
        as: 'originLocation',
        attributes: ['name'],
        required: false,
      },
      {
        model: Location,
        as: 'destinationLocation',
        attributes: ['name'],
        required: false,
      },
      {
        model: Location,
        as: 'currentLocation',
        attributes: ['name'],
        required: false,
      },
    ],
    distinct: true,
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });

  return {
    rows: rows.map((shipment) => {
      const shipmentData = shipment.get({ plain: true });

      return {
        id: shipmentData.id,
        code: shipmentData.code,
        status: shipmentData.status,
        sender_name: shipmentData.sender_name,
        recipient_name: shipmentData.recipient_name,
        origin_location: shipmentData.originLocation?.name ?? null,
        destination_location: shipmentData.destinationLocation?.name ?? null,
        current_location: shipmentData.currentLocation?.name ?? null,
        created_at: shipmentData.created_at,
      };
    }),
    pagination: {
      page,
      limit,
      totalData: count,
      totalPage: Math.ceil(count / limit),
    },
  };
};

// ================================================================
// CREATE SHIPMENT
// ================================================================

export const createShipmentStandardService = async (userId, payload) => {
  const shipmentId = await sequelize.transaction(async (transaction) => {
    const originLocation = await validateActiveRecord(
      Location,
      payload.origin_location_id,
      'Lokasi asal',
      { transaction }
    );

    await validateActiveRecord(Location, payload.destination_location_id, 'Lokasi tujuan', {
      transaction,
    });

    await validateActiveRecord(User, payload.sender_id, 'Pengirim', {
      attributes: userSafeAttributes,
      optional: true,
      transaction,
    });

    await validateActiveRecord(User, payload.recipient_id, 'Penerima', {
      attributes: userSafeAttributes,
      optional: true,
      transaction,
    });

    if (payload.parent_shipment_id) {
      const parentShipment = await Shipment.findByPk(payload.parent_shipment_id, { transaction });

      if (!parentShipment) {
        throw new AppError('Parent shipment tidak ditemukan', 404);
      }
    }

    const operationalDate = new Date().toLocaleDateString('en-CA');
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
    const img_qrcode_url = await generateAndSaveQRCode(code);

    const shipment = await Shipment.create(
      {
        code,
        created_by_id: userId,
        shipment_category: payload.shipment_category,
        sender_id: payload.sender_id || null,
        sender_name: payload.sender_name,
        sender_phone: payload.sender_phone || null,
        recipient_id: payload.recipient_id || null,
        recipient_name: payload.recipient_name,
        recipient_alias: payload.recipient_alias || null,
        recipient_phone: payload.recipient_phone || null,
        origin_location_id: payload.origin_location_id,
        destination_location_id: payload.destination_location_id,
        current_location_id: payload.origin_location_id,
        current_box_id: null,
        current_driver_trip_id: null,
        status: SHIPMENT_STATUS.PENDING,
        is_round_trip: payload.is_round_trip || false,
        parent_shipment_id: payload.parent_shipment_id || null,
        img_qrcode_url,
        notes: payload.notes || null,
      },
      { transaction }
    );

    if (payload.items?.length) {
      await ShipmentItem.bulkCreate(
        payload.items.map((item) => ({
          shipment_id: shipment.id,
          item_name: item.item_name,
          quantity: item.quantity,
          description: item.description || null,
          img_item_url: item.img_item_url || null,
        })),
        { transaction }
      );
    }

    await ShipmentTracking.create(
      {
        shipment_id: shipment.id,
        box_id: null,
        driver_trip_id: null,
        location_id: payload.origin_location_id,
        from_location_id: null,
        to_location_id: payload.destination_location_id,
        actor_id: userId,
        event_type: SHIPMENT_TRACKING_EVENT_TYPE.CREATED,
        shipment_status: SHIPMENT_STATUS.PENDING,
        notes: 'Shipment dibuat',
        metadata: {
          shipment_code: code,
          is_round_trip: payload.is_round_trip || false,
        },
      },
      { transaction }
    );

    return shipment.id;
  });

  const shipment = await Shipment.findByPk(shipmentId, {
    include: shipmentDetailInclude,
    distinct: true,
    order: [
      [{ model: ShipmentTracking, as: 'trackingLogs' }, 'created_at', 'ASC'],
      [{ model: Complaint, as: 'complaints' }, 'created_at', 'DESC'],
      [{ model: ShipmentItem, as: 'items' }, 'created_at', 'ASC'],
      [{ model: DeliveryProof, as: 'deliveryProofs' }, 'created_at', 'DESC'],
      [{ model: Shipment, as: 'returnShipments' }, 'created_at', 'DESC'],
    ],
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return shipment;
};

export const createShipmentPicLessService = async (userId, payload) => {
  const shipmentId = await sequelize.transaction(async (transaction) => {
    const originLocation = await validateActiveRecord(
      Location,
      payload.origin_location_id,
      'Lokasi asal',
      { transaction }
    );

    await validateActiveRecord(Location, payload.destination_location_id, 'Lokasi tujuan', {
      transaction,
    });

    await validateActiveRecord(User, payload.sender_id, 'Pengirim', {
      attributes: userSafeAttributes,
      optional: true,
      transaction,
    });

    await validateActiveRecord(User, payload.recipient_id, 'Penerima', {
      attributes: userSafeAttributes,
      optional: true,
      transaction,
    });

    if (payload.parent_shipment_id) {
      const parentShipment = await Shipment.findByPk(payload.parent_shipment_id, { transaction });

      if (!parentShipment) {
        throw new AppError('Parent shipment tidak ditemukan', 404);
      }
    }

    const operationalDate = new Date().toLocaleDateString('en-CA');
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
    const img_qrcode_url = await generateAndSaveQRCode(code);

    const shipment = await Shipment.create(
      {
        code,
        created_by_id: userId,
        shipment_category: payload.shipment_category,
        sender_id: payload.sender_id || null,
        sender_name: payload.sender_name,
        sender_phone: payload.sender_phone || null,
        recipient_id: payload.recipient_id || null,
        recipient_name: payload.recipient_name,
        recipient_alias: payload.recipient_alias || null,
        recipient_phone: payload.recipient_phone || null,
        origin_location_id: payload.origin_location_id,
        destination_location_id: payload.destination_location_id,
        current_location_id: payload.origin_location_id,
        current_box_id: null,
        current_driver_trip_id: null,
        status: SHIPMENT_STATUS.PENDING,
        is_round_trip: payload.is_round_trip || false,
        parent_shipment_id: payload.parent_shipment_id || null,
        img_qrcode_url,
        notes: payload.notes || null,
      },
      { transaction }
    );

    if (payload.items?.length) {
      await ShipmentItem.bulkCreate(
        payload.items.map((item) => ({
          shipment_id: shipment.id,
          item_name: item.item_name,
          quantity: item.quantity,
          description: item.description || null,
          img_item_url: item.img_item_url || null,
        })),
        { transaction }
      );
    }

    await ShipmentTracking.create(
      {
        shipment_id: shipment.id,
        box_id: null,
        driver_trip_id: null,
        location_id: payload.origin_location_id,
        from_location_id: null,
        to_location_id: payload.destination_location_id,
        actor_id: userId,
        event_type: SHIPMENT_TRACKING_EVENT_TYPE.CREATED,
        shipment_status: SHIPMENT_STATUS.PENDING,
        notes: 'Shipment dibuat',
        metadata: {
          shipment_code: code,
          is_round_trip: payload.is_round_trip || false,
        },
      },
      { transaction }
    );

    const openBoxes = await getOpenBoxService(
      {
        location_id: shipment.origin_location_id,
        date: operationalDate,
      },
      { transaction }
    );

    const matchingBox = openBoxes.find((box) => {
      if (box.boxShipments.length === 0) return true;

      return box.boxShipments[0].shipment.shipment_category === shipment.shipment_category;
    });

    let targetBoxId = matchingBox?.id;

    if (!targetBoxId) {
      const { box } = await createBoxService(
        {
          location_id: shipment.origin_location_id,
          box_date: operationalDate,
          notes: `Auto-generated for PIC-less flow (${shipment.shipment_category})`,
        },
        { transaction }
      );

      targetBoxId = box.id;
    }

    await scanShipmentToBoxService(
      targetBoxId,
      userId,
      {
        shipment_id: shipment.id,
        notes: 'Auto-added from PIC-less flow',
      },
      { transaction }
    );

    return shipment.id;
  });

  const shipment = await Shipment.findByPk(shipmentId, {
    include: shipmentDetailInclude,
    distinct: true,
    order: [
      [{ model: ShipmentTracking, as: 'trackingLogs' }, 'created_at', 'ASC'],
      [{ model: Complaint, as: 'complaints' }, 'created_at', 'DESC'],
      [{ model: ShipmentItem, as: 'items' }, 'created_at', 'ASC'],
      [{ model: DeliveryProof, as: 'deliveryProofs' }, 'created_at', 'DESC'],
      [{ model: Shipment, as: 'returnShipments' }, 'created_at', 'DESC'],
    ],
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return shipment;
};

// ================================================================
// SHIPMENT DETAIL
// ================================================================

export const getShipmentByIdService = async (id) => {
  const shipment = await Shipment.findByPk(id, {
    include: shipmentDetailInclude.filter(({ as }) => as !== 'trackingLogs'),
    distinct: true,
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return shipment;
};

export const getShipmentDetailByIdService = async (id) => {
  const shipment = await Shipment.findByPk(id, {
    include: shipmentDetailInclude,
    distinct: true,
    order: [
      [{ model: ShipmentTracking, as: 'trackingLogs' }, 'created_at', 'ASC'],
      [{ model: Complaint, as: 'complaints' }, 'created_at', 'DESC'],
      [{ model: ShipmentItem, as: 'items' }, 'created_at', 'ASC'],
      [{ model: DeliveryProof, as: 'deliveryProofs' }, 'created_at', 'DESC'],
      [{ model: Shipment, as: 'returnShipments' }, 'created_at', 'DESC'],
    ],
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return shipment;
};

export const getShipmentTrackingByIdService = async (id) => {
  const shipment = await Shipment.findByPk(id, {
    attributes: ['id', 'code', 'status'],
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  const timeline = await ShipmentTracking.findAll({
    where: { shipment_id: id },
    include: trackingTimelineInclude,
    order: [['created_at', 'ASC']],
  });

  return { shipment, timeline };
};

// ================================================================
// UPDATE & SHIPMENT ACTIONS
// ================================================================

export const updateShipmentByIdService = async (id, payload) => {
  const shipment = await Shipment.findByPk(id);

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  const sanitizedPayload = Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined)
  );

  await shipment.update(sanitizedPayload);

  const updatedShipment = await Shipment.findByPk(id, {
    include: shipmentDetailInclude.filter(({ as }) => as !== 'trackingLogs'),
    distinct: true,
  });

  if (!updatedShipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return updatedShipment;
};

export const confirmShipmentReceivedService = async (id, userId, payload = {}) => {
  await sequelize.transaction(async (transaction) => {
    const shipment = await Shipment.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!shipment) {
      throw new AppError('Shipment tidak ditemukan', 404);
    }

    if (shipment.status === SHIPMENT_STATUS.COMPLETED) {
      throw new AppError('Shipment sudah selesai dan tidak bisa dikonfirmasi ulang', 409);
    }

    if (shipment.status === SHIPMENT_STATUS.CANCELLED) {
      throw new AppError('Shipment sudah dibatalkan dan tidak bisa dikonfirmasi diterima', 409);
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
      where: { id: userId, is_active: true },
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
      throw new AppError('Anda tidak berhak mengonfirmasi penerimaan shipment ini', 403);
    }

    const now = new Date();

    await shipment.update(
      {
        status: SHIPMENT_STATUS.COMPLETED,
        confirmed_at: now,
        completed_at: now,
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

  const shipment = await Shipment.findByPk(id, {
    include: shipmentDetailInclude,
    distinct: true,
    order: [
      [{ model: ShipmentTracking, as: 'trackingLogs' }, 'created_at', 'ASC'],
      [{ model: Complaint, as: 'complaints' }, 'created_at', 'DESC'],
      [{ model: ShipmentItem, as: 'items' }, 'created_at', 'ASC'],
      [{ model: DeliveryProof, as: 'deliveryProofs' }, 'created_at', 'DESC'],
      [{ model: Shipment, as: 'returnShipments' }, 'created_at', 'DESC'],
    ],
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return shipment;
};

export const cancelShipmentService = async (shipmentId, userId, payload) => {
  const cancelledShipmentId = await sequelize.transaction(async (transaction) => {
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
          attributes: ['id', 'code', 'status', 'location_id', 'locked_at', 'picked_up_at'],
          required: true,
        },
      ],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    const cancelledAt = new Date();

    if (activeBoxShipment) {
      const { box } = activeBoxShipment;

      if (box.status !== BOXES_STATUS.OPEN || box.locked_at || box.picked_up_at) {
        throw new AppError(
          'Shipment sudah berada di box yang terkunci atau sudah dipickup, sehingga tidak bisa dibatalkan',
          409
        );
      }

      await activeBoxShipment.update({ removed_at: cancelledAt }, { transaction });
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
  });

  const shipment = await Shipment.findByPk(cancelledShipmentId, {
    include: shipmentDetailInclude,
    distinct: true,
    order: [
      [{ model: ShipmentTracking, as: 'trackingLogs' }, 'created_at', 'ASC'],
      [{ model: Complaint, as: 'complaints' }, 'created_at', 'DESC'],
      [{ model: ShipmentItem, as: 'items' }, 'created_at', 'ASC'],
      [{ model: DeliveryProof, as: 'deliveryProofs' }, 'created_at', 'DESC'],
      [{ model: Shipment, as: 'returnShipments' }, 'created_at', 'DESC'],
    ],
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return shipment;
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
      throw new AppError('Shipment tidak dapat dihapus karena masih digunakan oleh data lain', 409);
    }

    throw error;
  }
};

// ================================================================
// RETURN SHIPMENT
// ================================================================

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
    const operationalDate = new Date().toLocaleDateString('en-CA');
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
      await ShipmentItem.bulkCreate(
        payload.items.map((item) => ({
          shipment_id: returnShipment.id,
          item_name: item.item_name,
          quantity: item.quantity,
          description: item.description || null,
          img_item_url: item.img_item_url || null,
        })),
        { transaction }
      );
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

  const returnShipment = await Shipment.findByPk(returnShipmentId, {
    include: shipmentDetailInclude,
    distinct: true,
    order: [
      [{ model: ShipmentTracking, as: 'trackingLogs' }, 'created_at', 'ASC'],
      [{ model: Complaint, as: 'complaints' }, 'created_at', 'DESC'],
      [{ model: ShipmentItem, as: 'items' }, 'created_at', 'ASC'],
      [{ model: DeliveryProof, as: 'deliveryProofs' }, 'created_at', 'DESC'],
      [{ model: Shipment, as: 'returnShipments' }, 'created_at', 'DESC'],
    ],
  });

  if (!returnShipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return returnShipment;
};

// ================================================================
// COMPLAINT
// ================================================================

export const createComplaintService = async (shipmentId, userId, payload) => {
  const shipment = await Shipment.findByPk(shipmentId);

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  if (shipment.status === SHIPMENT_STATUS.CANCELLED) {
    throw new AppError('Tidak bisa membuat komplain untuk shipment yang sudah dibatalkan', 409);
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
    include: [
      {
        model: Shipment,
        as: 'shipment',
        attributes: ['id', 'code', 'sender_name', 'recipient_name', 'status'],
      },
      {
        model: User,
        as: 'reportedBy',
        attributes: userSafeAttributes,
      },
      {
        model: User,
        as: 'assignedTo',
        attributes: userSafeAttributes,
        required: false,
      },
    ],
  });
};

// ================================================================
// DELIVERY PROOF
// ================================================================

export const getDeliveryProofsByShipmentService = async (shipmentId) => {
  const shipment = await Shipment.findByPk(shipmentId, {
    attributes: ['id', 'code'],
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return DeliveryProof.findAll({
    where: { shipment_id: shipmentId },
    include: [
      {
        model: User,
        as: 'uploadedBy',
        attributes: userSafeAttributes,
        required: false,
      },
    ],
    order: [['created_at', 'DESC']],
  });
};

export const createDeliveryProofService = async (shipmentId, userId, payload) => {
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
    include: [
      {
        model: Shipment,
        as: 'shipment',
        attributes: ['id', 'code', 'sender_name', 'recipient_name', 'status'],
      },
      {
        model: User,
        as: 'uploadedBy',
        attributes: userSafeAttributes,
        required: false,
      },
    ],
  });
};
