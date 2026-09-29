import { roleMenus } from "./navigationMenu";

const addonOrder = ["pic", "driver", "user"];

export function getV2Navigation(user) {
  const primaryRole = user.primary_role;
  const primaryMenu = roleMenus[primaryRole];
  const addonMenus = [];

  if (primaryRole !== "super_admin") {
    for (const role of addonOrder) {
      if (role === primaryRole) {
        continue;
      }

      if (!user.roles.includes(role)) {
        continue;
      }

      const menu = roleMenus[role];

      addonMenus.push({
        role,
        mainMenu: menu.mainMenu,
        actions: menu.actions,
      });
    }
  }

  return {
    activeRole: primaryRole,
    mainMenu: primaryMenu?.mainMenu ?? [],
    actions: primaryMenu?.actions ?? [],
    addonMenus,
  };
}
