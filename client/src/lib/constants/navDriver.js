import { History, LayoutDashboard, ScanLine } from "lucide-react";

/**
 * NAV_ITEMS_DRIVER — daftar navigasi untuk role Driver.
 */
export const NAV_ITEMS_DRIVER = [
  { label: "Dashboard", path: "/driver/dashboard", icon: LayoutDashboard },
  { label: "Scan Box", path: "/driver/scan", icon: ScanLine },
  { label: "Riwayat", path: "/driver/history", icon: History },
];
