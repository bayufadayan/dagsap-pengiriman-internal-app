/* eslint-disable no-unused-vars */
import { LayoutDashboard, Package, Route, ScanLine, CirclePercent } from "lucide-react";

export const NAV_ITEMS_DRIVER = [
  { label: "Dashboard", path: "/driver/dashboard", icon: LayoutDashboard },
  { label: "Scan", path: "/driver/scan", icon: ScanLine },
  { label: "Box", path: "/driver/box", icon: Package },
  { label: "Trip", path: "/driver/trips", icon: Route },
  // { label: "Profile", path: "/driver/me", icon: CirclePercent },
];
