import { AlertCircle, LayoutDashboard, Package } from "lucide-react";

/**
 * NAV_ITEMS_PIC — daftar navigasi untuk role PIC.
 */
export const NAV_ITEMS_PIC = [
  { label: "Dashboard", path: "/pic/dashboard", icon: LayoutDashboard },
  { label: "Kiriman Masuk", path: "/pic/incoming", icon: Package },
  { label: "Box", path: "/pic/boxes", icon: Package },
  { label: "Komplain & Retur", path: "/pic/issues", icon: AlertCircle },
];
