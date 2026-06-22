import { LayoutDashboard, Package, Truck } from "lucide-react";

/**
 * NAV_ITEMS_USER — daftar navigasi untuk role User.
 *
 * `path` dipakai untuk routing & penentuan active state.
 * `icon` adalah komponen Lucide.
 */
export const NAV_ITEMS_USER = [
  { label: "Dashboard", path: "/user/dashboard", icon: LayoutDashboard },
  { label: "Kiriman Saya", path: "/user/shipments", icon: Package },
  { label: "Lacak Kiriman", path: "/user/tracking", icon: Truck },
];
