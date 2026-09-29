import { getV1Navigation } from "./getV1Navigation";
import { getV2Navigation } from "./getV2Navigation";

export function getFinalNavigation(user) {
  if (user.navigation_mode === "menu_v2610") {
    return getV2Navigation(user);
  }

  return {
    ...getV1Navigation(user),
    addonMenus: [],
  };
}
