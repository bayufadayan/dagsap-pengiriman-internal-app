import { LayoutDashboard, Package, Route, ScanLine } from "lucide-react";

export const NAV_ITEMS_DRIVER = [
  { label: "Dashboard", path: "/driver/dashboard", icon: LayoutDashboard },
  { label: "Scan", path: "/driver/scan", icon: ScanLine },
  { label: "Trip", path: "/driver/trips", icon: Route },
  { label: "Box", path: "/driver/box", icon: Package },
];
