export const locationArea = (value) => {
  const area = typeof value === 'string' ? value.trim().toLowerCase() : null;
  return ['barat', 'timur'].includes(area) ? area : null;
};

export const matchesArea = (membershipArea, reportArea) =>
  membershipArea === 'all' || (Boolean(reportArea) && membershipArea === reportArea);

export const responseRoleIds = (memberships, area) => memberships
  .filter((item) => matchesArea(item.area, area))
  .map((item) => item.bar_role_id);

export const viewScopes = (memberships, views) => {
  const areas = new Map(memberships.map((item) => [item.bar_role_id, item.area]));
  return views.filter((view) => areas.has(view.role_id)).map((view) => ({
    roleId: view.visible_role_id, area: areas.get(view.role_id),
  }));
};

export const visibleRoleIds = (scopes, area) => scopes
  .filter((scope) => matchesArea(scope.area, area))
  .map((scope) => scope.roleId);
