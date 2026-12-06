import { ROLE, UPDATE_STATUS } from '#shared/constants/enum.constants';

export const getPublicationState = (update, now = new Date()) => {
  if (update.status !== UPDATE_STATUS.PUBLISHED) return update.status;
  return update.publish_at && new Date(update.publish_at).getTime() > now.getTime()
    ? 'scheduled'
    : UPDATE_STATUS.PUBLISHED;
};

export const mapAdminUpdate = (update, now = new Date(), includeContent = true) => {
  const data = {
    id: update.id,
    version: update.version,
    base_version: update.base_version,
    release_number: update.release_number,
    title: update.title,
    target_roles: update.content.target_roles,
    status: update.status,
    publication_state: getPublicationState(update, now),
    publish_at: update.publish_at,
    target_location_ids: update.target_location_ids ?? null,
    modal_expires_at: update.modal_expires_at ?? null,
    modal_stopped_at: update.modal_stopped_at ?? null,
    created_at: update.created_at,
    updated_at: update.updated_at,
    created_by: update.createdBy
      ? { id: update.createdBy.id, name: update.createdBy.name }
      : { id: update.created_by_id },
  };
  if (includeContent) data.content = update.content;
  return data;
};

export const mapPublicUpdate = (update, roles) => {
  const targets = update.content.target_roles;
  const relevantRoles = Object.values(ROLE).filter(
    (role) => roles.includes(role) && (targets.includes('all') || targets.includes(role))
  );
  const content = {};
  if (update.content.general) content.general = update.content.general;
  for (const role of relevantRoles) {
    if (update.content[role]) content[role] = update.content[role];
  }
  return {
    id: update.id,
    version: update.version,
    title: update.title,
    publish_at: update.publish_at,
    target_roles: targets.includes('all') ? ['all'] : relevantRoles,
    content,
  };
};

export const updateAuditSnapshot = (update) => ({
  version: update.version,
  title: update.title,
  status: update.status,
  publish_at: update.publish_at,
  target_location_ids: update.target_location_ids ?? null,
  modal_expires_at: update.modal_expires_at ?? null,
  modal_stopped_at: update.modal_stopped_at ?? null,
  target_roles: update.content.target_roles,
});

export const updatePagination = (query, count) => ({
  page: query.page,
  limit: query.limit,
  totalData: count,
  totalPage: Math.ceil(count / query.limit),
});
