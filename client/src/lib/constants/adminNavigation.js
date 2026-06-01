import {
  LayoutGrid,
  Package,
  Route,
  ClipboardList,
  Truck,
  Users,
  FileText,
  Settings,
} from "lucide-react";

const adminNavigation = [
  {
    title: "Menu Utama",
    items: [
      { label: "Dashboard", icon: LayoutGrid, path: "/admin/", end: true },
      { label: "Pengiriman", icon: Package, path: "/admin/shipments" },
      { label: "Tracking", icon: Route, path: "/admin/trackings" },
      { label: "Assignment", icon: ClipboardList, path: "/admin/assignments" },
    ],
  },
  {
    title: "Manajemen",
    items: [
      { label: "Driver", icon: Truck, path: "/admin/drivers" },
      { label: "Pengguna", icon: Users, path: "/admin/users" },
    ],
  },
  {
    title: "Sistem",
    items: [
      { label: "Laporan", icon: FileText, path: "/admin/reports" },
      { label: "Pengaturan", icon: Settings, path: "/admin/settings" },
    ],
  },
];

export default adminNavigation;
