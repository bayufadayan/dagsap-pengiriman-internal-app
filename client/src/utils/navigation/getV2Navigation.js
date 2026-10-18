import { getNavigationKey, roleLabels } from "./navigationHelpers";
import { roleMenus } from "./navigationMenu";

const addonOrder = ["super_admin", "pic", "driver", "courier", "user"];

export function getV2Navigation(user) {
  const primaryRole = user.primary_role;
  const primaryMenu = roleMenus[primaryRole];
  const actions = [...(primaryMenu?.actions ?? [])];
  const addonMenus = [];

  for (const role of addonOrder) {
    if (role === primaryRole) {
      continue;
    }

    if (!user.roles.includes(role)) {
      continue;
    }

    const menu = roleMenus[role];
    if (!menu) continue;

    for (const action of menu.actions) {
      const alreadyAdded = actions.some(
        (item) => getNavigationKey(item) === getNavigationKey(action),
      );
      if (!alreadyAdded) actions.push(action);
    }

    if (primaryRole === "super_admin") continue;

    addonMenus.push({
      role,
      mainMenu: menu.mainMenu.map((item) => ({
        ...item,
        label: item.label === "Dashboard" ? `Dashboard ${roleLabels[role]}` : item.label,
      })),
      actions: [],
    });
  }

  return {
    activeRole: primaryRole,
    mainMenu: primaryMenu?.mainMenu ?? [],
    actions,
    addonMenus,
  };
}
