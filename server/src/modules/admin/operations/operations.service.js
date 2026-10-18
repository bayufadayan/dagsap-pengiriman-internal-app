import sequelize from '#config/db.config';
import db from '#database/models/index';
import * as boxRepository from '#modules/box/box.repository';
import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import {
  updateBoxDetailsService, lockBoxService, unlockBoxService, deleteBoxService,
  clearBoxShipmentsService, addShipmentsToBoxService, removeShipmentsFromBoxService,
  assignDriverToBoxService, cancelDriverAssignmentService, unloadBoxShipmentsService,
  forwardBoxShipmentsService, entrustBoxShipmentsService,
} from '#modules/box/box.service';
import { generateStandardBoxData } from '#modules/code-sequence/code-sequence.service';
import * as driverTripRepository from '#modules/driver-trip/driver-trip.repository';
import { departDriverTripService, arriveDriverTripService, createManualPickupService } from '#modules/driver-trip/driver-trip.service';
import * as locationRepository from '#modules/location/location.repository';
import * as shipmentRepository from '#modules/shipment/shipment.repository';
import * as userRepository from '#modules/user/user.repository';
import { BOXES_STATUS, OPERATION_MODE, PICKUP_CANCELLATION_STATUS, ROLE, TRIP_STATUS } from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';
import { getOperationalDate } from '#shared/utils/operational-date';

import { resolveAdminActingUser } from '../admin-acting-as.service.js';
import { recordAdminAction } from '../admin-audit.service.js';
import * as repository from './operations.repository.js';

const { Box, DriverTrip, PickupCancellationRequest } = db;

export const listAdminBoxes = repository.listBoxes;
export const getAdminBox = async (id) => {
  const box = await repository.getBox(id);
  if (!box) throw new AppError('Box tidak ditemukan', 404);
  return box;
};
export const listAdminTrips = repository.listTrips;
export const getAdminTrip = async (id) => {
  const trip = await repository.getTrip(id);
  if (!trip) throw new AppError('Trip tidak ditemukan', 404);
  return trip;
};
export const listAdminCancellations = repository.listCancellations;
export const getAdminCancellation = async (id) => {
  const request = await repository.getCancellation(id);
  if (!request) throw new AppError('Permintaan pembatalan tidak ditemukan', 404);
  return request;
};

export const createAdminBox = async (admin, payload) => sequelize.transaction(async (transaction) => {
  const origin = await locationRepository.findById(payload.origin_location_id, { transaction, lock: transaction.LOCK.UPDATE });
  if (!origin?.is_active || origin.operation_mode !== OPERATION_MODE.STANDARD) {
    throw new AppError('Box manual hanya dapat dibuat pada lokasi standard yang aktif', 409);
  }
  let destination = null;
  if (payload.destination_location_id) {
    destination = await locationRepository.findById(payload.destination_location_id, { transaction });
    if (!destination?.is_active || destination.id === origin.id) {
      throw new AppError('Lokasi tujuan tidak valid atau tidak aktif', 400);
    }
  }
  const boxData = await generateStandardBoxData(origin, transaction, getOperationalDate());
  const box = await boxRepository.createStandardBox({
    code: boxData.code, name: payload.name ?? boxData.name,
    locationId: origin.id, destinationLocationId: destination?.id ?? null,
    boxDate: boxData.boxDate, transaction,
  });
  await recordAdminAction({ actorUserId: admin.id, action: 'box.create', entityType: 'box', entityId: box.id,
    afterData: box.toJSON(), reason: payload.reason, transaction });
  return { id: box.id, code: box.code, status: box.status };
});

// Semua aksi Box memanggil workflow existing. Audit disisipkan sebelum transaksi workflow di-commit.
export const runAdminBoxAction = async (admin, boxId, action, payload) => {
  const box = await Box.findByPk(boxId);
  if (!box) throw new AppError('Box tidak ditemukan', 404);
  const { reason, on_behalf_of_user_id: representedId, ...fields } = payload;
  const acting = representedId
    ? await resolveAdminActingUser(admin, representedId, [ROLE.PIC])
    : { actingUser: admin, onBehalfOfUserId: null };
  const beforeData = { status: box.status, destination_location_id: box.destination_location_id, code: box.code };
  const adminAudit = async (transaction) => {
    const latest = await Box.findByPk(boxId, { transaction });
    await recordAdminAction({
      actorUserId: admin.id, onBehalfOfUserId: acting.onBehalfOfUserId,
      action: `box.${action.replace(/-/g, '_')}`, entityType: 'box', entityId: boxId,
      beforeData, afterData: latest ? { status: latest.status, destination_location_id: latest.destination_location_id } : { deleted: true },
      reason, metadata: fields, transaction,
    });
  };
  const user = acting.actingUser;
  if (action === 'update') return updateBoxDetailsService(user, boxId, fields, adminAudit);
  if (action === 'lock') return lockBoxService(user, boxId, adminAudit);
  if (action === 'unlock') return unlockBoxService(user, boxId, adminAudit);
  if (action === 'delete') return deleteBoxService(user, boxId, adminAudit);
  if (action === 'clear') return clearBoxShipmentsService(user, boxId, adminAudit);
  if (action === 'add-shipments') return addShipmentsToBoxService(user, boxId, fields, adminAudit);
  if (action === 'remove-shipments') return removeShipmentsFromBoxService(user, boxId, fields, adminAudit);
  if (action === 'assign-driver') return assignDriverToBoxService(user, boxId, fields, adminAudit);
  if (action === 'cancel-assignment') {
    const pending = await PickupCancellationRequest.findOne({ where: { box_id: boxId, status: PICKUP_CANCELLATION_STATUS.PENDING } });
    if (pending) throw new AppError('Ada permintaan pembatalan yang belum direview. Proses permintaan tersebut terlebih dahulu.', 409);
    return cancelDriverAssignmentService(user, boxId, adminAudit);
  }
  if (action === 'unload') return unloadBoxShipmentsService(user, boxId, fields, adminAudit);
  if (action === 'forward') return forwardBoxShipmentsService(user, boxId, fields, adminAudit);
  if (action === 'entrust') return entrustBoxShipmentsService(user, boxId, fields, adminAudit);
  throw new AppError('Aksi box tidak dikenal', 400);
};

export const reassignAdminTrip = async (admin, tripId, payload) => sequelize.transaction(async (transaction) => {
  const trip = await driverTripRepository.findDriverTripByIdForUpdate(tripId, transaction);
  if (!trip) throw new AppError('Trip tidak ditemukan', 404);
  if (trip.status !== TRIP_STATUS.ASSIGNED || trip.departed_at || !trip.box_id) {
    throw new AppError('Kru hanya dapat diganti pada trip box yang belum berangkat', 409);
  }
  const pending = await PickupCancellationRequest.count({ where: { driver_trip_id: tripId, status: PICKUP_CANCELLATION_STATUS.PENDING }, transaction });
  if (pending) throw new AppError('Selesaikan permintaan pembatalan sebelum mengganti kru', 409);
  const box = await boxRepository.findBoxByIdForUpdate(trip.box_id, transaction);
  if (!box || box.status !== BOXES_STATUS.ASSIGNED || box.picked_up_at) {
    throw new AppError('Status box tidak cocok untuk pergantian kru', 409);
  }
  for (const id of [payload.driver_id, payload.kenek_id].filter(Boolean)) {
    const crew = await userRepository.findActiveUserWithRolesForUpdate(id, transaction);
    if (!crew || (crew.role !== ROLE.DRIVER && !crew.userRoles?.some((item) => item.role === ROLE.DRIVER))) {
      throw new AppError('Kru harus aktif dan memiliki role driver', 409);
    }
    if (id !== trip.driver_id && id !== trip.kenek_id) {
      const busy = await driverTripRepository.findActiveTripByCrewMemberId(id, transaction);
      if (busy) throw new AppError(`Kru ${crew.name} masih memiliki perjalanan aktif`, 409);
    }
  }
  const beforeData = { driver_id: trip.driver_id, kenek_id: trip.kenek_id };
  await trip.update({ driver_id: payload.driver_id, kenek_id: payload.kenek_id ?? null }, { transaction });
  await recordAdminAction({ actorUserId: admin.id, action: 'driver_trip.reassign', entityType: 'driver_trip', entityId: tripId,
    beforeData, afterData: { driver_id: trip.driver_id, kenek_id: trip.kenek_id }, reason: payload.reason, transaction });
  return { id: trip.id, code: trip.code, driver_id: trip.driver_id, kenek_id: trip.kenek_id };
});

export const createAdminManualPickup = async (admin, payload) => {
  const acting = await resolveAdminActingUser(admin, payload.driver_id, [ROLE.DRIVER]);
  return createManualPickupService(acting.actingUser, {
    box_id: payload.box_id, to_location_id: payload.to_location_id,
  }, async (transaction, trip) => {
    await recordAdminAction({ actorUserId: admin.id, onBehalfOfUserId: payload.driver_id,
      action: 'driver_trip.manual_pickup', entityType: 'driver_trip', entityId: trip.id,
      afterData: { code: trip.code, box_id: payload.box_id, driver_id: payload.driver_id, status: trip.status },
      reason: payload.reason, transaction });
  });
};

export const departAdminTrip = async (admin, tripId, payload) => {
  const trip = await DriverTrip.findByPk(tripId);
  if (!trip) throw new AppError('Trip tidak ditemukan', 404);
  const acting = await resolveAdminActingUser(admin, trip.driver_id, [ROLE.DRIVER]);
  return departDriverTripService(acting.actingUser, tripId, { shipment_ids: payload.shipment_ids }, async (transaction) => {
    await recordAdminAction({ actorUserId: admin.id, onBehalfOfUserId: trip.driver_id,
      action: 'driver_trip.depart', entityType: 'driver_trip', entityId: tripId,
      beforeData: { status: TRIP_STATUS.ASSIGNED }, afterData: { status: TRIP_STATUS.DEPARTED },
      reason: payload.reason, metadata: { shipment_ids: payload.shipment_ids }, transaction });
  });
};

export const arriveAdminTrip = async (admin, tripId, payload, files) => {
  const trip = await DriverTrip.findByPk(tripId);
  if (!trip) throw new AppError('Trip tidak ditemukan', 404);
  const acting = await resolveAdminActingUser(admin, trip.driver_id, [ROLE.DRIVER]);
  const { reason, ...workflowBody } = payload;
  return arriveDriverTripService({ authUser: acting.actingUser, tripId, payload: workflowBody, files,
    adminAudit: async (transaction) => recordAdminAction({ actorUserId: admin.id, onBehalfOfUserId: trip.driver_id,
      action: 'driver_trip.arrive', entityType: 'driver_trip', entityId: tripId,
      beforeData: { status: TRIP_STATUS.DEPARTED }, afterData: { status: TRIP_STATUS.COMPLETED },
      reason, metadata: { shipment_ids: workflowBody.shipment_ids }, transaction }),
  });
};

export const createAdminCancellation = async (admin, payload) => sequelize.transaction(async (transaction) => {
  const trip = await driverTripRepository.findDriverTripByIdForUpdate(payload.driver_trip_id, transaction);
  if (!trip || trip.status !== TRIP_STATUS.ASSIGNED || trip.departed_at || !trip.box_id) {
    throw new AppError('Hanya assignment yang belum berangkat yang dapat dimintakan pembatalan', 409);
  }
  const box = await boxRepository.findBoxByIdForUpdate(trip.box_id, transaction);
  if (!box || box.status !== BOXES_STATUS.ASSIGNED || box.picked_up_at) {
    throw new AppError('Box sudah tidak dapat dibatalkan', 409);
  }
  const pending = await PickupCancellationRequest.count({ where: { box_id: box.id, status: PICKUP_CANCELLATION_STATUS.PENDING }, transaction });
  if (pending) throw new AppError('Box sudah memiliki permintaan pembatalan pending', 409);
  const request = await PickupCancellationRequest.create({
    driver_trip_id: trip.id, trip_code: trip.code, box_id: box.id,
    driver_id: trip.driver_id, origin_location_id: trip.from_location_id,
    requested_by_id: trip.driver_id, reason: payload.reason, status: PICKUP_CANCELLATION_STATUS.PENDING,
  }, { transaction });
  await recordAdminAction({ actorUserId: admin.id, onBehalfOfUserId: trip.driver_id,
    action: 'pickup_cancellation.create', entityType: 'pickup_cancellation', entityId: request.id,
    afterData: { driver_trip_id: trip.id, box_id: box.id, status: request.status }, reason: payload.reason, transaction });
  return { id: request.id, status: request.status };
});

export const reviewAdminCancellation = async (admin, id, decision, payload) => sequelize.transaction(async (transaction) => {
  const request = await PickupCancellationRequest.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
  if (!request) throw new AppError('Permintaan tidak ditemukan', 404);
  if (request.status !== PICKUP_CANCELLATION_STATUS.PENDING) throw new AppError('Permintaan sudah diputuskan', 409);

  if (decision === 'approve') {
    if (!request.driver_trip_id) throw new AppError('Trip permintaan tidak ditemukan', 409);
    const trip = await driverTripRepository.findDriverTripByIdForUpdate(request.driver_trip_id, transaction);
    const box = await boxRepository.findBoxByIdForUpdate(request.box_id, transaction);
    if (!trip || trip.id !== request.driver_trip_id || trip.box_id !== request.box_id ||
        trip.driver_id !== request.driver_id || trip.status !== TRIP_STATUS.ASSIGNED || trip.departed_at ||
        !box || box.status !== BOXES_STATUS.ASSIGNED || box.picked_up_at) {
      throw new AppError('Trip/box telah berubah. Permintaan tidak dapat disetujui', 409);
    }
    const shipments = await shipmentRepository.findAssignableShipmentsByBoxIdForUpdate(box.id, transaction);
    if (!shipments.length) throw new AppError('Box tidak memiliki shipment yang siap dijemput', 409);
    // Trip assigned lama dihapus sesuai workflow existing. Simpan trip_code sebagai histori permintaan.
    request.driver_trip_id = null;
    await request.save({ transaction });
    const deleted = await driverTripRepository.deleteAssignedDriverTripById(trip.id, transaction);
    if (deleted !== 1) throw new AppError('Assignment gagal dibatalkan', 409);
    const [updated] = await boxRepository.markBoxLockedFromAssignedById(box.id, transaction);
    if (updated !== 1) throw new AppError('Status box gagal dikembalikan', 409);
  }

  request.status = decision === 'approve' ? PICKUP_CANCELLATION_STATUS.APPROVED : PICKUP_CANCELLATION_STATUS.REJECTED;
  request.review_notes = payload.notes;
  request.reviewed_by_id = admin.id;
  request.reviewed_at = new Date();
  await request.save({ transaction });
  await recordAdminAction({ actorUserId: admin.id, action: `pickup_cancellation.${decision}`, entityType: 'pickup_cancellation', entityId: id,
    beforeData: { status: PICKUP_CANCELLATION_STATUS.PENDING }, afterData: { status: request.status, trip_code: request.trip_code },
    reason: payload.notes, metadata: { box_id: request.box_id, driver_id: request.driver_id }, transaction });
  return { id: request.id, status: request.status };
});
