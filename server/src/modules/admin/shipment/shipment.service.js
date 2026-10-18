import sequelize from '#config/db.config';
import db from '#database/models/index';
import { resolveAdminActingUser } from '#modules/admin/admin-acting-as.service';
import { recordAdminAction } from '#modules/admin/admin-audit.service';
import { getShipmentOperationModeService } from '#modules/shipment/service/shipment-query.service';
import {
  createShipmentPicLessService,
  createShipmentStandardService,
} from '#modules/shipment/service/shipment-create.service';
import {
  cancelShipmentService,
  confirmShipmentReceivedService,
  forceConfirmShipmentReceivedService,
} from '#modules/shipment/service/shipment-workflow.service';
import { IMAGE_SOURCE_TYPE } from '#modules/upload/upload.constant';
import { OPERATION_MODE, ROLE, SHIPMENT_CATEGORY, SHIPMENT_STATUS } from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';

import * as shipmentAdminRepository from './shipment.repository.js';

const { ShipmentItem, User, ImageManagement } = db;

export const listAdminShipments = shipmentAdminRepository.listShipments;
export const listAdminTracking = shipmentAdminRepository.listTracking;

export const getAdminShipment = async (id) => {
  const shipment = await shipmentAdminRepository.findShipmentDetail(id);
  if (!shipment) throw new AppError('Pengiriman tidak ditemukan', 404);
  return shipment;
};

export const getAdminTracking = async (id) => {
  const event = await shipmentAdminRepository.findTrackingById(id);
  if (!event) throw new AppError('Event tracking tidak ditemukan', 404);
  const annotations = await shipmentAdminRepository.listTrackingAnnotations(id);
  return { event, annotations };
};

export const createAdminShipment = async (admin, payload) => {
  const { on_behalf_of_user_id: representedId, ...shipmentPayload } = payload;
  const acting = await resolveAdminActingUser(admin, representedId ?? null, representedId ? [ROLE.USER, ROLE.PIC, ROLE.DRIVER] : []);
  const adminContext = { actorUserId: admin.id, onBehalfOfUserId: acting.onBehalfOfUserId };
  const mode = await getShipmentOperationModeService(shipmentPayload.origin_location_id);

  if (mode === OPERATION_MODE.STANDARD) {
    return createShipmentStandardService(acting.actingUser.id, shipmentPayload, adminContext);
  }
  if (mode === OPERATION_MODE.PIC_LESS) {
    return createShipmentPicLessService(acting.actingUser.id, shipmentPayload, adminContext);
  }
  throw new AppError('Mode operasional lokasi tidak dikenal', 400);
};

export const updateAdminShipment = async (admin, id, payload) => sequelize.transaction(async (transaction) => {
  const shipment = await shipmentAdminRepository.findShipmentForUpdate(id, transaction);
  if (!shipment) throw new AppError('Pengiriman tidak ditemukan', 404);
  const { reason, ...changes } = payload;
  const identityFields = ['sender_id', 'sender_name', 'recipient_id', 'recipient_name'];
  if (identityFields.some((key) => Object.hasOwn(changes, key))) {
    if (shipment.status !== SHIPMENT_STATUS.PENDING || shipment.current_box_id || shipment.current_driver_trip_id) {
      throw new AppError('Pengirim/penerima hanya dapat dikoreksi saat shipment masih pending dan belum masuk box/trip', 409);
    }
  }
  if (Object.hasOwn(changes, 'sender_id') && changes.sender_id) {
    const user = await User.findByPk(changes.sender_id, { transaction });
    if (!user?.is_active) throw new AppError('Pengirim tidak aktif atau tidak ditemukan', 400);
    if (!Object.hasOwn(changes, 'sender_name')) changes.sender_name = user.name;
    if (!Object.hasOwn(changes, 'sender_phone')) changes.sender_phone = user.phone;
  }
  if (Object.hasOwn(changes, 'recipient_id') && changes.recipient_id) {
    const user = await User.findByPk(changes.recipient_id, { transaction, include: [{ association: 'userRoles', attributes: ['role'] }] });
    if (!user?.is_active || (user.role !== ROLE.USER && !user.userRoles.some((role) => role.role === ROLE.USER))) {
      throw new AppError('Penerima harus memiliki role user dan aktif', 400);
    }
    if (!Object.hasOwn(changes, 'recipient_name')) changes.recipient_name = user.name;
    if (!Object.hasOwn(changes, 'recipient_phone')) changes.recipient_phone = user.phone;
  }

  const before = Object.fromEntries(Object.keys(changes).map((key) => [key, shipment[key]]));
  await shipment.update(changes, { transaction });
  await recordAdminAction({ actorUserId: admin.id, action: 'shipment.update', entityType: 'shipment', entityId: id,
    beforeData: before, afterData: changes, reason, transaction });
  return { id: shipment.id, status: shipment.status };
});

async function checkEditableItems(shipmentId, transaction) {
  const shipment = await shipmentAdminRepository.findShipmentForUpdate(shipmentId, transaction);
  if (!shipment) throw new AppError('Pengiriman tidak ditemukan', 404);
  if (shipment.status !== SHIPMENT_STATUS.PENDING || shipment.current_box_id || shipment.current_driver_trip_id) {
    throw new AppError('Isi shipment hanya dapat diubah saat status pending dan belum masuk box/trip', 409);
  }
  const usedInBox = await db.BoxShipment.count({ where: { shipment_id: shipmentId }, transaction });
  if (usedInBox > 0) throw new AppError('Shipment yang pernah diproses dalam box tidak dapat diubah isinya', 409);
  return shipment;
}

async function getAvailableImage(imageId, adminId, transaction) {
  const image = await ImageManagement.findOne({
    where: { id: imageId, uploaded_by_id: adminId, deleted_at: null, source_type: IMAGE_SOURCE_TYPE.SHIPMENT_ITEM, source_row_id: null },
    transaction, lock: transaction.LOCK.UPDATE,
  });
  if (!image) throw new AppError('Foto item tidak ditemukan, telah digunakan, atau bukan upload milik admin', 400);
  return image;
}

export const createAdminShipmentItem = async (admin, shipmentId, payload) => sequelize.transaction(async (transaction) => {
  const shipment = await checkEditableItems(shipmentId, transaction);
  const items = await shipmentAdminRepository.listItems(shipmentId, transaction);
  const image = payload.image_management_id ? await getAvailableImage(payload.image_management_id, admin.id, transaction) : null;
  const item = await ShipmentItem.create({
    shipment_id: shipmentId, position: items.length + 1, item_name: payload.item_name,
    quantity: shipment.shipment_category === SHIPMENT_CATEGORY.DOCUMENT ? 1 : payload.quantity,
    description: payload.description ?? null, img_item_url: image?.image_url ?? null,
  }, { transaction });
  if (image) await image.update({ source_row_id: String(item.id) }, { transaction });
  await recordAdminAction({ actorUserId: admin.id, action: 'shipment.item_create', entityType: 'shipment_item', entityId: item.id,
    afterData: item.toJSON(), metadata: { shipment_id: shipmentId }, transaction });
  return item;
});

export const updateAdminShipmentItem = async (admin, shipmentId, itemId, payload) => sequelize.transaction(async (transaction) => {
  const shipment = await checkEditableItems(shipmentId, transaction);
  const item = await ShipmentItem.findOne({ where: { id: itemId, shipment_id: shipmentId }, transaction, lock: transaction.LOCK.UPDATE });
  if (!item) throw new AppError('Item tidak ditemukan pada shipment ini', 404);
  const { reason, image_management_id, ...changes } = payload;
  if (shipment.shipment_category === SHIPMENT_CATEGORY.DOCUMENT && Object.hasOwn(changes, 'quantity')) changes.quantity = 1;
  const before = item.toJSON();
  if (image_management_id) {
    const image = await getAvailableImage(image_management_id, admin.id, transaction);
    changes.img_item_url = image.image_url;
    await image.update({ source_row_id: String(item.id) }, { transaction });
  } else if (image_management_id === null) {
    changes.img_item_url = null;
  }
  await item.update(changes, { transaction });
  if (Object.hasOwn(changes, 'img_item_url') && before.img_item_url) {
    await ImageManagement.update({ deleted_at: new Date() }, {
      where: { source_type: IMAGE_SOURCE_TYPE.SHIPMENT_ITEM, source_row_id: String(item.id), image_url: before.img_item_url, deleted_at: null },
      transaction,
    });
  }
  await recordAdminAction({ actorUserId: admin.id, action: 'shipment.item_update', entityType: 'shipment_item', entityId: item.id,
    beforeData: before, afterData: item.toJSON(), reason, metadata: { shipment_id: shipmentId }, transaction });
  return item;
});

export const deleteAdminShipmentItem = async (admin, shipmentId, itemId, reason) => sequelize.transaction(async (transaction) => {
  await checkEditableItems(shipmentId, transaction);
  const items = await shipmentAdminRepository.listItems(shipmentId, transaction);
  const item = items.find((row) => Number(row.id) === Number(itemId));
  if (!item) throw new AppError('Item tidak ditemukan', 404);
  if (items.length === 1) throw new AppError('Item terakhir tidak boleh dihapus. Batalkan shipment jika tidak akan dikirim.', 409);
  const before = item.toJSON();
  if (item.img_item_url) {
    await ImageManagement.update({ deleted_at: new Date() }, {
      where: { source_type: IMAGE_SOURCE_TYPE.SHIPMENT_ITEM, source_row_id: String(item.id), image_url: item.img_item_url, deleted_at: null },
      transaction,
    });
  }
  await item.destroy({ transaction });
  const remainingItems = items.filter((row) => row.id !== item.id);
  for (let index = 0; index < remainingItems.length; index += 1) {
    if (remainingItems[index].position !== index + 1) {
      await remainingItems[index].update({ position: index + 1 }, { transaction });
    }
  }
  await recordAdminAction({ actorUserId: admin.id, action: 'shipment.item_delete', entityType: 'shipment_item', entityId: item.id,
    beforeData: before, reason, metadata: { shipment_id: shipmentId }, transaction });
  return { deleted_item_id: itemId };
});

export const cancelAdminShipment = async (admin, id, reason) => {
  const shipment = await getAdminShipment(id);
  // Layanan cancellation lama sudah memeriksa status, lokasi, box, dan trip.
  const senderId = shipment.sender_id ?? null;
  await cancelShipmentService(id, senderId, { actorUserId: admin.id, onBehalfOfUserId: senderId, reason });
  return getAdminShipment(id);
};

export const confirmAdminShipment = async (admin, id, reason) => {
  const shipment = await getAdminShipment(id);
  if (!shipment.recipient_id) throw new AppError('Pengiriman tidak memiliki akun penerima. Gunakan alur koreksi yang sesuai.', 409);
  await confirmShipmentReceivedService(id, shipment.recipient_id, { actorUserId: admin.id, onBehalfOfUserId: shipment.recipient_id, reason });
  return getAdminShipment(id);
};

export const forceConfirmAdminShipment = async (admin, id, payload) => {
  const shipment = await getAdminShipment(id);
  if (!shipment.recipient_id) throw new AppError('Pengiriman tidak memiliki akun penerima untuk force confirm', 409);
  await forceConfirmShipmentReceivedService(id, shipment.recipient_id,
    { image_management_id: payload.image_management_id, notes: payload.notes ?? null },
    { actorUserId: admin.id, onBehalfOfUserId: shipment.recipient_id, reason: payload.reason });
  return getAdminShipment(id);
};

export const annotateAdminTracking = async (admin, id, reason) => sequelize.transaction(async (transaction) => {
  const event = await db.ShipmentTracking.findByPk(id, { transaction });
  if (!event) throw new AppError('Event tracking tidak ditemukan', 404);
  await recordAdminAction({ actorUserId: admin.id, action: 'tracking.annotate', entityType: 'shipment_tracking', entityId: id,
    reason, metadata: { shipment_id: event.shipment_id, event_type: event.event_type }, transaction });
  return { tracking_id: id };
});
