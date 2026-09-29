import {
  Box,
  Boxes,
  Building2,
  History,
  LayoutDashboard,
  Package,
  Plus,
  Route,
  Truck,
  Users,
} from "lucide-react";

export const roleMenus = {
  user: {
    mainMenu: [
      { label: "Dashboard", path: "/dashboard/user", icon: LayoutDashboard },
      { label: "Pengiriman", path: "/preview", icon: Package },
      { label: "Lacak Dokumen/Barang", mobileLabel: "Lacak", path: "/preview", icon: Truck },
    ],
    actions: [{ label: "Buat pengiriman", path: "/preview", icon: Plus }],
  },
  pic: {
    mainMenu: [
      { label: "Dashboard", path: "/dashboard/pic", icon: Box },
      { label: "Riwayat Box", path: "/preview", icon: History },
    ],
    actions: [],
  },
  driver: {
    mainMenu: [
      { label: "Dashboard", path: "/dashboard/driver", icon: LayoutDashboard },
      { label: "Riwayat Trip", path: "/preview", icon: Route },
    ],
    actions: [],
  },
  super_admin: {
    mainMenu: [
      { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
      { label: "User", path: "/admin/users", icon: Users },
      { label: "Lokasi", path: "/admin/locations", icon: Building2 },
      { label: "Kiriman", path: "/admin/shipments", icon: Package },
      { label: "Trip Driver", path: "/admin/driver-trips", icon: Route },
      { label: "Box", path: "/admin/boxes", icon: Boxes },
    ],
    actions: [],
  },
};
