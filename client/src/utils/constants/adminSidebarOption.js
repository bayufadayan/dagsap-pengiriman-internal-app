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

const menuGroups = [
  {
    title: "Menu Utama",
    items: [
      { label: "Dashboard", icon: LayoutGrid, active: false },
      { label: "Pengiriman", icon: Package, active: false },
      { label: "Tracking", icon: Route, active: false },
      { label: "Assignment", icon: ClipboardList, active: false },
    ],
  },
  {
    title: "Manajemen",
    items: [
      { label: "Driver", icon: Truck, active: false },
      { label: "Pengguna", icon: Users, active: false },
    ],
  },
  {
    title: "Sistem",
    items: [
      { label: "Laporan", icon: FileText, active: true },
      { label: "Pengaturan", icon: Settings, active: false },
    ],
  },
];

export default menuGroups;
