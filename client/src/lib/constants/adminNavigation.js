import {
  LayoutDashboard,
  Package,
  ClipboardList,
  Activity,
  Users,
  Truck,
  UserCircle,
  MapPin,
  Building2,
  BriefcaseBusiness,
} from "lucide-react";

const adminNavigation = [
  {
    title: "Overview",
    items: [{ label: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard", end: true }],
  },
  {
    title: "Operasional",
    items: [
      { label: "Semua Pengiriman", icon: Package, path: "/admin/shipments" },
      { label: "Plotting Driver", icon: ClipboardList, path: "/admin/assignments" },
      { label: "Monitoring", icon: Activity, path: "/admin/monitoring" },
    ],
  },
  {
    title: "Master Data",
    items: [
      { label: "Lokasi Kantor", icon: MapPin, path: "/admin/locations" },
      { label: "Divisi", icon: Building2, path: "/admin/divisions" },
      { label: "Posisi", icon: BriefcaseBusiness, path: "/admin/positions" },
    ],
  },
  {
    title: "Akun & SDM",
    items: [
      { label: "Pengguna", icon: Users, path: "/admin/users" },
      { label: "Driver", icon: Truck, path: "/admin/drivers" },
      { label: "Profil Saya", icon: UserCircle, path: "/admin/profile" },
    ],
  },
];

export default adminNavigation;
