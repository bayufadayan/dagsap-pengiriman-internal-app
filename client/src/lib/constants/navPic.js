import { Inbox, LayoutDashboard, Package, ScanLine } from "lucide-react";

export const NAV_ITEMS_PIC = [
  { label: "Dashboard", path: "/pic/dashboard", icon: LayoutDashboard },
  { label: "Box Lokasi", path: "/pic/boxes", icon: Package },
  { label: "Box Masuk", path: "/pic/incoming-box", icon: Inbox },
  { label: "Scan Masuk", path: "/pic/incoming-box/scan", icon: ScanLine },
];
