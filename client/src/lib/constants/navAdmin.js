import {
  AlertCircle,
  BarChart3,
  Boxes,
  Building2,
  History,
  LayoutDashboard,
  Package,
  RotateCcw,
  Route,
  Settings,
  Users,
} from "lucide-react";

/**
 * NAV_ITEMS_ADMIN — daftar navigasi untuk role Super Admin.
 */
export const NAV_ITEMS_ADMIN = [
  { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  { label: "User", path: "/admin/users", icon: Users },
  { label: "Lokasi", path: "/admin/locations", icon: Building2 },
  { label: "Kiriman", path: "/admin/shipments", icon: Package },
  { label: "Trip Driver", path: "/admin/driver-trips", icon: Route },
  { label: "Box", path: "/admin/boxes", icon: Boxes },
  { label: "Komplain", path: "/admin/complaints", icon: AlertCircle },
  { label: "Retur", path: "/admin/returns", icon: RotateCcw },
  { label: "Reports", path: "/admin/reports", icon: BarChart3 },
  { label: "Log Aktivitas", path: "/admin/activity-logs", icon: History },
  { label: "Pengaturan", path: "/admin/settings", icon: Settings },
];
