export const roleLabels = {
  user: "User",
  pic: "PIC",
  driver: "Driver",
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

  // Menu sementara berbagi /preview; key membedakan menu yang dipilih.
  const selectedItem = matchingItems.find(
    (item) => getNavigationKey(item) === location.state?.navigationKey,
  );

  return (
    selectedItem ?? matchingItems.sort((first, second) => second.path.length - first.path.length)[0]
  );
}
