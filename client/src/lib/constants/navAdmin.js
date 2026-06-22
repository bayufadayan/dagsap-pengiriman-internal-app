import {
  AlertCircle,
  Building2,
  LayoutDashboard,
  Package,
  Truck,
  Undo2,
  Users,
} from "lucide-react";

/**
 * NAV_ITEMS_ADMIN — daftar navigasi untuk role Super Admin.
 */
export const NAV_ITEMS_ADMIN = [
  { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Kiriman", path: "/admin/shipments", icon: Package },
  { label: "Box", path: "/admin/boxes", icon: Package },
  { label: "Driver", path: "/admin/drivers", icon: Truck },
  { label: "Komplain", path: "/admin/complaints", icon: AlertCircle },
  { label: "Retur", path: "/admin/returns", icon: Undo2 },
  { label: "Lokasi", path: "/admin/locations", icon: Building2 },
  { label: "Pengguna", path: "/admin/users", icon: Users },
];
