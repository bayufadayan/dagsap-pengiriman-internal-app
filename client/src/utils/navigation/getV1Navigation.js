import { roleMenus } from "./navigationMenu";

export function getV1Navigation(user) {
  const savedRole = localStorage.getItem(`activeMenuRole:${user.id}`);

  let activeRole = user.primary_role;

  if (user.roles.includes(savedRole) && roleMenus[savedRole]) {
    activeRole = savedRole;
  }

  const menu = roleMenus[activeRole];

  return {
    activeRole,
    mainMenu: menu?.mainMenu ?? [],
    actions: menu?.actions ?? [],
  };
}
