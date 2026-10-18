import * as adminRepository from './admin.repository.js';

const privateFields = new Set([
  'password', 'hashedpassword', 'accesstoken', 'refreshtoken', 'token',
  'resetpasswordtoken', 'authorization', 'cookie', 'secret', 'apikey',
]);

function cleanAuditData(value) {
  if (Array.isArray(value)) {
    return value.map((item) => cleanAuditData(item));
  }

  if (value && typeof value === 'object') {
    if (value instanceof Date) return value.toISOString();

    const cleaned = {};
    for (const [key, item] of Object.entries(value)) {
      const normalizedKey = key.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (privateFields.has(normalizedKey)) continue;
      cleaned[key] = cleanAuditData(item);
    }
    return cleaned;
  }

  return value;
}

// Panggil dalam transaction yang sama dengan perubahan bisnis agar log dan aksi tetap sinkron.
export const recordAdminAction = async ({
  actorUserId,
  onBehalfOfUserId = null,
  action,
  entityType,
  entityId,
  beforeData = null,
  afterData = null,
  reason = null,
  metadata = null,
  transaction,
}) => {
  if (!transaction) {
    throw new Error('Audit admin wajib dicatat dalam transaksi database');
  }

  return adminRepository.createAuditLog(
    {
      actor_user_id: actorUserId,
      on_behalf_of_user_id: onBehalfOfUserId,
      action,
      entity_type: entityType,
      entity_id: String(entityId),
      before_data: cleanAuditData(beforeData),
      after_data: cleanAuditData(afterData),
      reason,
      metadata: cleanAuditData(metadata),
      created_at: new Date(),
    },
    transaction
  );
};
