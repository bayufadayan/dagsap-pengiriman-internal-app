import { recordAdminAction } from '#modules/admin/admin-audit.service';
import { AppError } from '#shared/errors/app.error';

export const toPlain = (item) => (typeof item.toJSON === 'function' ? item.toJSON() : item);

export const requireItem = (item, label) => {
  if (!item) throw new AppError(`${label} tidak ditemukan`, 404);
  return item;
};

export const auditBaAdminAction = async (
  actor,
  action,
  entityType,
  item,
  beforeData,
  transaction,
  afterData
) => {
  await recordAdminAction({
    actorUserId: actor.id,
    action: `berita_acara.${action}`,
    entityType,
    entityId: item.id,
    beforeData,
    afterData: action.endsWith('.delete') ? null : (afterData ?? toPlain(item)),
    transaction,
  });
};
