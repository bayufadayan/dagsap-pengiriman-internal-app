export const roleLabels = {
  user: "User",
  pic: "PIC",
  driver: "Driver",
  courier: "Courier",
  super_admin: "Super Admin",
};

export function getNavigationKey(item) {
  return `${item.path}:${item.label}`;
}

export function getNavigationItems(navigation) {
  return [
    ...navigation.mainMenu,
    ...navigation.actions,
    ...navigation.addonMenus.flatMap((menu) => [...menu.mainMenu, ...menu.actions]),
  ];
}

export function getActiveNavigationItem(navigation, location) {
  const items = getNavigationItems(navigation);
  const matchingItems = items.filter(
    (item) => location.pathname === item.path || location.pathname.startsWith(`${item.path}/`),
  );

  return matchingItems.sort((first, second) => second.path.length - first.path.length)[0];
}

export function getAdminNavigationGroups(items) {
  const groups = [];

  for (const item of items) {
    const title = item.group ?? "Lainnya";
    let group = groups.find((entry) => entry.title === title);

    if (!group) {
      group = { title, items: [] };
      groups.push(group);
    }

    group.items.push(item);
  }

  return groups;
}
