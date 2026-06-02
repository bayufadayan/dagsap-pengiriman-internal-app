import { LayoutGrid, Package, ClipboardList, Activity, Users, UserCircle } from "lucide-react";

const adminNavigation = [
  {
    title: "Menu Utama",
    items: [
      { label: "Dashboard", icon: LayoutGrid, path: "/admin/", end: true },
      { label: "Pengiriman", icon: Package, path: "/admin/shipments" },
      { label: "Plotting Driver", icon: ClipboardList, path: "/admin/assignments" },
      { label: "Monitoring", icon: Activity, path: "/admin/monitoring" },
    ],
  },
  {
    title: "Manajemen",
    items: [
      { label: "Pengguna", icon: Users, path: "/admin/users" },
      { label: "Driver", icon: Users, path: "/admin/drivers" },
    ],
  },
  {
    title: "Akun",
    items: [{ label: "Profil", icon: UserCircle, path: "/admin/profile" }],
  },
];

export default adminNavigation;
