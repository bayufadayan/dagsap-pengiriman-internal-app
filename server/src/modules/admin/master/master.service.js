import bcrypt from 'bcryptjs';
import { Op } from 'sequelize';

import sequelize from '#config/db.config';
import db from '#database/models/index';
import { recordAdminAction } from '#modules/admin/admin-audit.service';
import { getLocationsService } from '#modules/location/location.service';
import { getUsersService } from '#modules/user/user.service';
import { BOXES_STATUS, COURIER_BAG_STATUS, DRIVER_ACCESS, ROLE, SHIPMENT_STATUS, TRIP_STATUS } from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';

import * as masterRepository from './master.repository.js';

const { Location, User, UserRole, DriverAccess } = db;
const locationSorts = ['name', 'code', 'type', 'operation_mode', 'pickup_method', 'is_active', 'created_at', 'updated_at'];
const userSorts = ['name', 'employee_id', 'email', 'role', 'position', 'is_active', 'created_at', 'updated_at'];

export const listAdminLocations = async (query) => {
  const { role, has_role, default_location_id, ...filters } = query;
  return getLocationsService({ ...filters, sort_by: locationSorts.includes(filters.sort_by) ? filters.sort_by : 'created_at' });
};

export const listAdminUsers = async (query) => {
  const { type, access_type, operation_mode, pickup_method, ...filters } = query;
  return getUsersService({ ...filters, sort_by: userSorts.includes(filters.sort_by) ? filters.sort_by : 'created_at' });
};

export const getAdminLocation = async (id) => {
  const location = await Location.findByPk(id);
  if (!location) throw new AppError('Lokasi tidak ditemukan', 404);
  return location;
};
export const getAdminUser = async (id) => {
  const user = await User.findByPk(id, {
    attributes: { exclude: ['password', 'reset_password_token', 'reset_password_expires'] },
    include: [
      { association: 'defaultLocation', attributes: ['id', 'code', 'name'] },
      { association: 'userRoles', attributes: ['role'] },
    ],
  });
  if (!user) throw new AppError('User tidak ditemukan', 404);
  const access = await DriverAccess.findAll({ where: { user_id: id }, attributes: ['access_key'] });
  return { ...user.toJSON(), driver_access: access.map((item) => item.access_key) };
};

export const listAdminRelated = async (kind, id, query) => {
  if (kind === 'location') await getAdminLocation(id);
  else await getAdminUser(id);
  const result = await masterRepository.findRelatedData(kind, id, query);
  if (!result) throw new AppError('Relasi tidak tersedia untuk data ini', 400);
  return result;
};

export const createAdminLocation = async (actor, payload) => sequelize.transaction(async (transaction) => {
  let code = payload.code?.trim().toUpperCase() ?? '';
  if (!code) {
    const stem = payload.name.trim().replace(/[^a-zA-Z0-9]/g, '').slice(0, 3).toUpperCase() || 'LOC';
    code = stem;
    let number = 1;
    while (await Location.findOne({ where: { code }, transaction })) {
      code = `${stem}${number}`;
      number += 1;
    }
  } else if (await Location.findOne({ where: { code }, transaction })) {
    throw new AppError('Kode lokasi sudah digunakan', 409);
  }

  const location = await Location.create({ ...payload, code }, { transaction });
  await recordAdminAction({ actorUserId: actor.id, action: 'location.create', entityType: 'location', entityId: location.id, afterData: location.toJSON(), transaction });
  return location;
});

export const updateAdminLocation = async (actor, id, payload) => sequelize.transaction(async (transaction) => {
  const location = await masterRepository.findLocationForUpdate(id, transaction);
  if (!location) throw new AppError('Lokasi tidak ditemukan', 404);
  const before = location.toJSON();
  if (payload.is_active === false && location.is_active) {
    const openShipments = await db.Shipment.count({
      where: {
        [Op.or]: [
          { origin_location_id: id }, { destination_location_id: id }, { current_location_id: id },
        ],
        status: { [Op.notIn]: [SHIPMENT_STATUS.DELIVERED, SHIPMENT_STATUS.CANCELLED] },
      },
      transaction,
    });
    const openBoxes = await db.Box.count({
      where: {
        [Op.or]: [{ location_id: id }, { destination_location_id: id }],
        status: { [Op.notIn]: [BOXES_STATUS.COMPLETED, BOXES_STATUS.CANCELLED] },
      },
      transaction,
    });
    const ongoingTrips = await db.DriverTrip.count({
      where: {
        [Op.or]: [{ from_location_id: id }, { to_location_id: id }],
        status: { [Op.notIn]: [TRIP_STATUS.COMPLETED, TRIP_STATUS.CANCELLED] },
      },
      transaction,
    });
    if (openShipments || openBoxes || ongoingTrips) {
      throw new AppError('Lokasi masih digunakan shipment, box, atau trip aktif. Selesaikan prosesnya sebelum menonaktifkan.', 409);
    }
  }
  if (payload.code) {
    const existing = await Location.findOne({ where: { code: payload.code, id: { [Op.ne]: id } }, transaction });
    if (existing) throw new AppError('Kode lokasi sudah digunakan', 409);
  }
  await location.update(payload, { transaction });
  await recordAdminAction({ actorUserId: actor.id, action: 'location.update', entityType: 'location', entityId: id, beforeData: before, afterData: location.toJSON(), transaction });
  return location;
});

export const deleteAdminLocation = async (actor, id) => sequelize.transaction(async (transaction) => {
  const location = await masterRepository.findLocationForUpdate(id, transaction);
  if (!location) throw new AppError('Lokasi tidak ditemukan', 404);
  const references = await masterRepository.findHistoryReferences('location', id, transaction);
  if (references.length > 0) {
    throw new AppError('Lokasi sudah mempunyai relasi/riwayat. Nonaktifkan lokasi sebagai gantinya.', 409);
  }
  const before = location.toJSON();
  await location.destroy({ transaction });
  await recordAdminAction({ actorUserId: actor.id, action: 'location.delete', entityType: 'location', entityId: id, beforeData: before, transaction });
  return true;
});

async function ensureValidLocation(locationId, transaction) {
  if (locationId == null) return;
  const location = await Location.findByPk(locationId, { transaction });
  if (!location?.is_active) throw new AppError('Lokasi tidak tersedia atau sudah nonaktif', 400);
}

async function preventLastAdminLoss(targetId, nextRoles, isActive, transaction) {
  const users = await masterRepository.findAllAdminsForUpdate(transaction);
  const activeAdmins = users.filter((item) => item.is_active &&
    (item.role === ROLE.SUPER_ADMIN || item.userRoles.some((assigned) => assigned.role === ROLE.SUPER_ADMIN)));
  const targetIsAdmin = activeAdmins.some((item) => item.id === targetId);
  if (targetIsAdmin && (!isActive || !nextRoles.includes(ROLE.SUPER_ADMIN)) && activeAdmins.length <= 1) {
    throw new AppError('Super Admin aktif terakhir tidak boleh dinonaktifkan atau kehilangan role admin', 409);
  }
}

async function saveDriverAccess(userId, accessKey, roles, transaction) {
  if (accessKey && !roles.includes(ROLE.DRIVER)) {
    throw new AppError('Akses Executive Driver membutuhkan role driver', 400);
  }
  await DriverAccess.destroy({ where: { user_id: userId }, transaction });
  if (accessKey === DRIVER_ACCESS.EXECUTIVE_DRIVER) {
    await DriverAccess.create({ user_id: userId, access_key: accessKey }, { transaction });
  }
}

export const createAdminUser = async (actor, payload) => {
  const hashedPassword = await bcrypt.hash(payload.password, 10);
  const created = await sequelize.transaction(async (transaction) => {
    await ensureValidLocation(payload.default_location_id, transaction);
    const exists = await masterRepository.findUserByIdentity(payload.employee_id, payload.email, transaction);
    if (exists) throw new AppError('NIK atau email sudah digunakan', 409);
    const roles = [...new Set(payload.roles ?? [payload.primary_role])];
    if (!roles.includes(payload.primary_role)) throw new AppError('Role utama harus ada dalam daftar role', 400);
    const user = await User.create({
      employee_id: payload.employee_id,
      name: payload.name,
      email: payload.email ?? null,
      phone: payload.phone ?? null,
      position: payload.position ?? null,
      default_location_id: payload.default_location_id ?? null,
      is_active: payload.is_active,
      role: payload.primary_role,
      password: hashedPassword,
    }, { transaction });
    for (const userRole of roles) {
      await UserRole.create({ user_id: user.id, role: userRole }, { transaction });
    }
    if (payload.driver_access) await saveDriverAccess(user.id, payload.driver_access, roles, transaction);
    await recordAdminAction({ actorUserId: actor.id, action: 'user.create', entityType: 'user', entityId: user.id, afterData: { ...user.toJSON(), roles }, transaction });
    return { id: user.id };
  });
  return getAdminUser(created.id);
};

export const updateAdminUser = async (actor, id, payload) => {
  await sequelize.transaction(async (transaction) => {
    const user = await masterRepository.findUserForUpdate(id, transaction);
    if (!user) throw new AppError('User tidak ditemukan', 404);
    const before = user.toJSON();
    if (payload.default_location_id !== undefined && payload.default_location_id !== user.default_location_id) {
      await ensureValidLocation(payload.default_location_id, transaction);
    }
    if (payload.is_active === false) {
      if (user.is_active) {
        const ongoingTrips = await db.DriverTrip.count({
          where: {
            [Op.or]: [{ driver_id: id }, { kenek_id: id }],
            status: { [Op.notIn]: [TRIP_STATUS.COMPLETED, TRIP_STATUS.CANCELLED] },
          },
          transaction,
        });
        const courierTasks = await db.CourierBag.count({
          where: {
            courier_id: id,
            status: { [Op.notIn]: [COURIER_BAG_STATUS.DELIVERED, COURIER_BAG_STATUS.CANCELLED] },
          },
          transaction,
        });
        if (ongoingTrips || courierTasks) {
          throw new AppError('User masih memiliki trip atau tugas kurir aktif. Selesaikan atau alihkan tugas terlebih dahulu.', 409);
        }
      }
      const roles = [user.role, ...user.userRoles.map((item) => item.role)];
      await preventLastAdminLoss(id, roles, false, transaction);
    }
    if (payload.employee_id !== undefined || payload.email !== undefined) {
      const exists = await masterRepository.findUserByIdentity(
        payload.employee_id ?? user.employee_id,
        payload.email === undefined ? user.email : payload.email,
        transaction,
        id
      );
      if (exists) throw new AppError('NIK atau email sudah digunakan', 409);
    }
    await user.update(payload, { transaction });
    await recordAdminAction({ actorUserId: actor.id, action: 'user.update', entityType: 'user', entityId: id, beforeData: before, afterData: user.toJSON(), transaction });
  });
  return getAdminUser(id);
};

export const updateAdminUserRoles = async (actor, id, payload) => {
  await sequelize.transaction(async (transaction) => {
    const user = await masterRepository.findUserForUpdate(id, transaction);
    if (!user) throw new AppError('User tidak ditemukan', 404);
    const beforeRoles = [user.role, ...user.userRoles.map((item) => item.role)];
    const roles = [...new Set(payload.roles)];
    await preventLastAdminLoss(id, roles, user.is_active, transaction);
    if (beforeRoles.includes(ROLE.DRIVER) && !roles.includes(ROLE.DRIVER)) {
      const ongoing = await db.DriverTrip.count({
        where: {
          [Op.or]: [{ driver_id: id }, { kenek_id: id }],
          status: { [Op.notIn]: [TRIP_STATUS.COMPLETED, TRIP_STATUS.CANCELLED] },
        },
        transaction,
      });
      if (ongoing) throw new AppError('Role Driver masih diperlukan untuk trip aktif', 409);
    }
    if (beforeRoles.includes(ROLE.COURIER) && !roles.includes(ROLE.COURIER)) {
      const ongoing = await db.CourierBag.count({
        where: {
          courier_id: id,
          status: { [Op.notIn]: [COURIER_BAG_STATUS.DELIVERED, COURIER_BAG_STATUS.CANCELLED] },
        },
        transaction,
      });
      if (ongoing) throw new AppError('Role Courier masih diperlukan untuk tugas aktif', 409);
    }
    const existingAccess = await DriverAccess.findOne({ where: { user_id: id }, transaction });
    const driverAccess = payload.driver_access === undefined ? existingAccess?.access_key ?? null : payload.driver_access;
    if (driverAccess && !roles.includes(ROLE.DRIVER)) {
      throw new AppError('Cabut akses Executive Driver sebelum mencabut role driver', 400);
    }
    await user.update({ role: payload.primary_role }, { transaction });
    await UserRole.destroy({ where: { user_id: id }, transaction });
    for (const role of roles) {
      await UserRole.create({ user_id: id, role }, { transaction });
    }
    if (payload.driver_access !== undefined) await saveDriverAccess(id, payload.driver_access, roles, transaction);
    await recordAdminAction({ actorUserId: actor.id, action: 'user.roles.update', entityType: 'user', entityId: id, beforeData: { primary_role: beforeRoles[0], roles: [...new Set(beforeRoles)], driver_access: existingAccess?.access_key ?? null }, afterData: { primary_role: payload.primary_role, roles, driver_access: driverAccess }, transaction });
  });
  return getAdminUser(id);
};

export const deleteAdminUser = async (actor, id) => sequelize.transaction(async (transaction) => {
  const user = await masterRepository.findUserForUpdate(id, transaction);
  if (!user) throw new AppError('User tidak ditemukan', 404);
  if (actor.id === id) throw new AppError('Akun yang sedang digunakan tidak boleh dihapus', 409);
  await preventLastAdminLoss(id, [], false, transaction);
  const references = await masterRepository.findHistoryReferences('user', id, transaction);
  if (references.length) throw new AppError('User sudah memiliki relasi/riwayat. Nonaktifkan akun sebagai gantinya.', 409);
  const before = user.toJSON();
  await DriverAccess.destroy({ where: { user_id: id }, transaction });
  await UserRole.destroy({ where: { user_id: id }, transaction });
  await user.destroy({ transaction });
  await recordAdminAction({ actorUserId: actor.id, action: 'user.delete', entityType: 'user', entityId: id, beforeData: before, transaction });
  return true;
});

export const getAdminRoleSummary = masterRepository.getRoleSummary;
export const getAdminLocationSummary = masterRepository.getLocationSummary;
