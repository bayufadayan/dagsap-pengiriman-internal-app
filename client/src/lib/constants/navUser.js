// eslint-disable-next-line no-unused-vars
import { Inbox, LayoutDashboard, Package, PlusCircle, Truck, UserRound } from "lucide-react";

/**
 * NAV_ITEMS_USER — daftar navigasi untuk role User.
 *
 * `path` dipakai untuk routing & penentuan active state.
 * `icon` adalah komponen Lucide.
 */
export const NAV_ITEMS_USER = [
  { label: "Buat Pengiriman", path: "/user/shipments/new", icon: PlusCircle, isMain: true },
  { label: "Dashboard", path: "/user/dashboard", icon: LayoutDashboard },
  { label: "Kiriman Saya", path: "/user/shipments", icon: Package },
  { label: "Kiriman Datang", path: "/user/incoming", icon: Inbox },
  // { label: "Lacak Kiriman", path: "/user/tracking", icon: Truck },
  // { label: "Profile", path: "/user/me", icon: UserRound },
];
