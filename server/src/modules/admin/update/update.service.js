import sequelize from '#config/db.config';
import db from '#database/models/index';
import { recordAdminAction } from '#modules/admin/admin-audit.service';
import {
  getPublicationState,
  mapAdminUpdate,
  updateAuditSnapshot,
  updatePagination,
} from '#modules/update/update.helper';
import * as repository from '#modules/update/update.repository';
import { updateContentSchema } from '#modules/update/update.validation';
import { UPDATE_STATUS } from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';

async function validateLocations(ids, transaction) {
  if (ids && (await db.Location.count({ where: { id: ids }, transaction })) !== ids.length)
    throw new AppError('Lokasi yang dipilih tidak ditemukan', 400);
}

function validateModalTime(expiresAt, publishAt) {
  if (
    expiresAt &&
    publishAt &&
    new Date(expiresAt).getTime() <= new Date(publishAt).getTime()
  )
    throw new AppError('Waktu akhir modal harus setelah waktu publikasi', 400);
}

export const listAdminUpdatesService = async (query) => {
  const now = new Date();
  const { rows, count } = await repository.findAdminUpdates(query, now);
  return {
    rows: rows.map((row) => mapAdminUpdate(row, now, false)),
    pagination: updatePagination(query, count),
  };
};

export const getBaseVersionsService = async () => {
  const rows = await repository.findBaseVersions();
  return {
    rows: rows.map((row) => ({
      base_version: row.base_version,
      latest_release_number: Number(row.latest_release_number),
    })),
  };
};

export const getAdminUpdateService = async (id) => {
  const update = await repository.findAdminUpdateById(id);
  if (!update) throw new AppError('Pembaruan tidak ditemukan', 404);
  return mapAdminUpdate(update);
};

export const createAdminUpdateService = async (admin, payload) => {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await sequelize.transaction(async (transaction) => {
        await validateLocations(payload.target_location_ids, transaction);
        const last = await repository.findLastReleaseForUpdate(
          payload.base_version,
          transaction
        );
        if (payload.mode === 'new' && last)
          throw new AppError(
            'Versi utama sudah ada. Gunakan mode existing untuk menambah versi.',
            409
          );
        if (payload.mode === 'existing' && !last)
          throw new AppError('Versi utama belum ada. Gunakan mode new.', 409);
        const releaseNumber = last ? Number(last.release_number) + 1 : 1;
        if (releaseNumber > 4294967295)
          throw new AppError('Nomor rilis untuk versi utama ini sudah mencapai batas', 409);
        const update = await repository.createUpdate(
          {
            base_version: payload.base_version,
            release_number: releaseNumber,
            version: `${payload.base_version}/${releaseNumber}`,
            title: payload.title,
            content: payload.content,
            status: UPDATE_STATUS.DRAFT,
            publish_at: null,
            target_location_ids: payload.target_location_ids ?? null,
            modal_expires_at: payload.modal_expires_at ?? null,
            created_by_id: admin.id,
          },
          transaction
        );
        await recordAdminAction({
          actorUserId: admin.id,
          action: 'update.create',
          entityType: 'update',
          entityId: update.id,
          afterData: updateAuditSnapshot(update),
          transaction,
        });
        const detail = await repository.findAdminUpdateById(update.id, transaction);
        return mapAdminUpdate(detail);
      });
    } catch (error) {
      const code = error.original?.code ?? error.parent?.code;
      const conflict =
        error.name === 'SequelizeUniqueConstraintError' ||
        ['ER_LOCK_DEADLOCK', 'ER_LOCK_WAIT_TIMEOUT'].includes(code);
      if (!conflict) throw error;
      if (attempt === 2)
        throw new AppError(
          'Nomor versi sedang digunakan oleh request lain. Coba lagi.',
          409
        );
    }
  }
};

export const patchAdminUpdateService = async (admin, id, payload) =>
  sequelize.transaction(async (transaction) => {
    const update = await repository.findAdminUpdateById(id, transaction);
    if (!update) throw new AppError('Pembaruan tidak ditemukan', 404);
    const now = new Date();
    const state = getPublicationState(update, now);
    if (state === UPDATE_STATUS.WITHDRAWN)
      throw new AppError(
        'Pembaruan yang ditarik tidak dapat diedit atau diterbitkan ulang',
        409
      );
    if (state === UPDATE_STATUS.PUBLISHED) {
      if (
        Object.hasOwn(payload, 'target_location_ids') &&
        JSON.stringify([...(payload.target_location_ids ?? [])].sort()) !==
          JSON.stringify([...(update.target_location_ids ?? [])].sort())
      )
        throw new AppError(
          'Target lokasi pembaruan yang sudah tayang tidak dapat diubah',
          409
        );
      if (Object.hasOwn(payload, 'publish_at'))
        throw new AppError('Jadwal pembaruan yang sudah tayang tidak dapat diubah', 409);
      if (
        payload.content &&
        JSON.stringify([...payload.content.target_roles].sort()) !==
          JSON.stringify([...update.content.target_roles].sort())
      ) {
        throw new AppError(
          'Target role pembaruan yang sudah tayang tidak dapat diubah. Buat pembaruan baru.',
          409
        );
      }
    }
    if (Object.hasOwn(payload, 'target_location_ids'))
      await validateLocations(payload.target_location_ids, transaction);
    validateModalTime(
      Object.hasOwn(payload, 'modal_expires_at')
        ? payload.modal_expires_at
        : update.modal_expires_at,
      Object.hasOwn(payload, 'publish_at') ? payload.publish_at : update.publish_at
    );
    if (Object.hasOwn(payload, 'publish_at')) {
      if (state === 'scheduled' && !payload.publish_at)
        throw new AppError('Gunakan cancel-schedule untuk membatalkan jadwal', 409);
      if (payload.publish_at && payload.publish_at.getTime() <= now.getTime())
        throw new AppError('Jadwal harus berada di masa depan', 400);
    }
    const before = updateAuditSnapshot(update);
    await repository.saveUpdate(update, payload, transaction);
    await recordAdminAction({
      actorUserId: admin.id,
      action: 'update.update',
      entityType: 'update',
      entityId: id,
      beforeData: before,
      afterData: updateAuditSnapshot(update),
      metadata: { content_changed: Boolean(payload.content) },
      transaction,
    });
    return mapAdminUpdate(update, now);
  });

export const changeUpdatePublicationService = async (admin, id, action, payload = {}) =>
  sequelize.transaction(async (transaction) => {
    const update = await repository.findAdminUpdateById(id, transaction);
    if (!update) throw new AppError('Pembaruan tidak ditemukan', 404);
    const now = new Date();
    const state = getPublicationState(update, now);
    const before = updateAuditSnapshot(update);
    let values;
    let auditAction;
    if (action === 'publish') {
      if (state !== UPDATE_STATUS.DRAFT)
        throw new AppError('Hanya draft yang dapat dipublikasikan', 409);
      updateContentSchema.parse(update.content);
      const requested = Object.hasOwn(payload, 'publish_at')
        ? payload.publish_at
        : update.publish_at;
      const publishAt =
        requested && new Date(requested).getTime() > now.getTime()
          ? new Date(requested)
          : now;
      validateModalTime(update.modal_expires_at, publishAt);
      values = { status: UPDATE_STATUS.PUBLISHED, publish_at: publishAt };
      auditAction = publishAt.getTime() > now.getTime() ? 'schedule' : 'publish';
    } else if (action === 'stop-modal') {
      if (state !== UPDATE_STATUS.PUBLISHED)
        throw new AppError('Hanya modal pembaruan yang sudah tayang dapat dihentikan', 409);
      if (update.modal_stopped_at) return mapAdminUpdate(update, now);
      values = { modal_stopped_at: now };
      auditAction = 'stop_modal';
    } else if (action === 'cancel-schedule') {
      if (state !== 'scheduled')
        throw new AppError(
          'Hanya pembaruan terjadwal yang belum tayang yang dapat dibatalkan',
          409
        );
      values = { status: UPDATE_STATUS.DRAFT, publish_at: null };
      auditAction = 'cancel_schedule';
    } else if (action === 'withdraw') {
      if (state !== UPDATE_STATUS.PUBLISHED)
        throw new AppError('Hanya pembaruan yang sudah tayang yang dapat ditarik', 409);
      values = { status: UPDATE_STATUS.WITHDRAWN };
      auditAction = 'withdraw';
    } else throw new AppError('Transisi publikasi tidak valid', 400);
    await repository.saveUpdate(update, values, transaction);
    await recordAdminAction({
      actorUserId: admin.id,
      action: `update.${auditAction}`,
      entityType: 'update',
      entityId: id,
      beforeData: before,
      afterData: updateAuditSnapshot(update),
      transaction,
    });
    return mapAdminUpdate(update, now);
  });

export const deleteAdminUpdateService = async (admin, id) =>
  sequelize.transaction(async (transaction) => {
    const update = await repository.findAdminUpdateById(id, transaction);
    if (!update) throw new AppError('Pembaruan tidak ditemukan', 404);
    if (update.status !== UPDATE_STATUS.DRAFT)
      throw new AppError('Hanya draft yang belum pernah tayang yang dapat dihapus', 409);
    const before = updateAuditSnapshot(update);
    await repository.deleteUpdate(update, transaction);
    await recordAdminAction({
      actorUserId: admin.id,
      action: 'update.delete_draft',
      entityType: 'update',
      entityId: id,
      beforeData: before,
      transaction,
    });
  });
