import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import UpdatesTestApp from "./updates-ui";
import { installUpdatesFixtures } from "./updatesFixtures";

const options = new URLSearchParams(window.location.search);
const role = options.get("as") ?? "multi";
const roles = role === "multi" ? ["user", "pic", "driver"] : [role];
const user = {
  id: `updates-fixture-${role}`,
  name: `${role} (fixture)`,
  role: roles[0],
  primary_role: roles[0],
  roles,
  navigation_mode: options.get("nav") ?? "menu_v2610",
};
const screens = {
  list: "/updates",
  detail: "/updates/2610-aabbccddeeff0011",
  missing: "/updates/2610-0000000000000099",
  admin: "/admin/updates",
  gallery: "/admin/image-gallery",
  new: "/admin/updates/new",
  draft: "/admin/updates/2610-bbccddeeff000000",
  scheduled: "/admin/updates/2610-bbccddeeff000001",
  withdrawn: "/admin/updates/2610-bbccddeeff000002",
  published: "/admin/updates/2610-aabbccddeeff0011",
};
if (options.get("frame") === "1") installUpdatesFixtures(user, options);
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <UpdatesTestApp initialUser={user} entry={screens[options.get("screen")] ?? "/updates"} />
  </StrictMode>,
);
