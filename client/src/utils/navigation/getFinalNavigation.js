import { BookOpen, UserRound, Blocks } from "lucide-react";

import { getV1Navigation } from "./getV1Navigation";
import { getV2Navigation } from "./getV2Navigation";

export function getFinalNavigation(user) {
  const navigation =
    user.navigation_mode === "menu_v2610"
      ? getV2Navigation(user)
      : { ...getV1Navigation(user), addonMenus: [] };
  return {
    ...navigation,
    mainMenu: [
      ...navigation.mainMenu,
      { label: "Profile", path: "/profile/me", icon: UserRound, group: "Main menu" },
      { label: "Pembaruan SPID", path: "/updates", icon: BookOpen, group: "Main menu" },
      { label: "Aplikasi lain", path: "/apps", icon: Blocks, group: "Main menu" },
    ],
  };
}
