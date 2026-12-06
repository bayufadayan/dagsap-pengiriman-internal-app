import { AppError } from '#shared/errors/app.error';

import { mapPublicUpdate, updatePagination } from './update.helper.js';
import * as repository from './update.repository.js';

export const listUpdatesService = async (user, query) => {
  const { rows, count } = await repository.findPublicUpdates(
    user.roles,
    query,
    new Date(),
    user.default_location_id
  );
  return {
    rows: rows.map((row) => mapPublicUpdate(row, user.roles)),
    pagination: updatePagination(query, count),
  };
};

export const getLatestUpdateService = async (user) => {
  const now = new Date();
  const update = await repository.findLatestPublicUpdate(
    user.roles,
    now,
    user.default_location_id
  );
  if (
    update?.modal_stopped_at ||
    (update?.modal_expires_at && new Date(update.modal_expires_at) <= now)
  )
    return null;
  return update ? mapPublicUpdate(update, user.roles) : null;
};

export const getUpdateService = async (user, id) => {
  const update = await repository.findPublicUpdateById(
    id,
    user.roles,
    new Date(),
    user.default_location_id
  );
  if (!update) throw new AppError('Pembaruan tidak ditemukan', 404);
  return mapPublicUpdate(update, user.roles);
};
