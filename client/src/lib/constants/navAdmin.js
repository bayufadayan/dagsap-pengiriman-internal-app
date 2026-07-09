import {
  Boxes,
  Building2,
  LayoutDashboard,
  Package,
  Route,
  Users,
  UserRound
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
  { label: "Profil", path: "/admin/me", icon: UserRound },
];
