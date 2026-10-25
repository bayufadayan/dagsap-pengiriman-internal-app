import {
  BookOpen,
  Box,
  Boxes,
  Building2,
  Camera,
  ClipboardCheck,
  FileImage,
  History,
  LayoutDashboard,
  ListOrdered,
  Package,
  Plus,
  Route,
  Tags,
  Truck,
  Users,
} from "lucide-react";

export const NAVIGATION_ACTIONS = {
  CREATE_SHIPMENT: "create_shipment",
};

export const roleMenus = {
  user: {
    mainMenu: [
      {
        label: "Dashboard",
        path: "/dashboard/user",
        icon: LayoutDashboard,
      },
      {
        label: "Pengiriman",
        path: "/shipments",
        icon: Package,
      },
    ],

    actions: [
      {
        label: "Buat pengiriman",
        action: NAVIGATION_ACTIONS.CREATE_SHIPMENT,
        icon: Plus,
      },
    ],
  },

  pic: {
    mainMenu: [
      {
        label: "Dashboard",
        path: "/dashboard/pic",
        icon: Box,
      },
      {
        label: "Riwayat Box",
        path: "/boxes/history",
        icon: History,
      },
    ],

    actions: [],
  },

  driver: {
    mainMenu: [
      {
        label: "Dashboard",
        path: "/dashboard/driver",
        icon: LayoutDashboard,
      },
      {
        label: "Riwayat Trip",
        path: "/driver-trips/history",
        icon: Route,
      },
    ],

    actions: [],
  },

  courier: {
    mainMenu: [
      {
        label: "Dashboard",
        path: "/dashboard/courier",
        icon: LayoutDashboard,
      },
      {
        label: "Riwayat Antar",
        path: "/courier/history",
        icon: Route,
      },
    ],

    actions: [],
  },

  super_admin: {
    mainMenu: [
      {
        label: "Dashboard",
        path: "/admin/dashboard",
        icon: LayoutDashboard,
        group: "Utama",
      },
      {
        label: "Lokasi",
        path: "/admin/locations",
        icon: Building2,
        group: "Data utama",
      },
      {
        label: "User",
        path: "/admin/users",
        icon: Users,
        group: "Data utama",
      },
      {
        label: "Kiriman",
        path: "/admin/shipments",
        icon: Package,
        group: "Data utama",
      },
      {
        label: "Box",
        path: "/admin/boxes",
        icon: Boxes,
        group: "Data utama",
      },
      {
        label: "Trip Driver",
        path: "/admin/driver-trips",
        icon: Route,
        group: "Data utama",
      },
      {
        label: "Tracking",
        path: "/admin/tracking",
        icon: Truck,
        group: "Data utama",
      },
      {
        label: "Galeri Foto",
        path: "/admin/image-gallery",
        icon: FileImage,
        group: "Pihak ketiga",
      },
      {
        label: "Urutan Kode",
        path: "/admin/code-sequences",
        icon: ListOrdered,
        group: "Data pendukung",
      },
      {
        label: "Bukti Pengiriman",
        path: "/admin/delivery-proofs",
        icon: Camera,
        group: "Data pendukung",
      },
      {
        label: "Pembatalan Pickup",
        path: "/admin/pickup-cancellations",
        icon: ClipboardCheck,
        group: "Data pendukung",
      },
      {
        label: "Role User",
        path: "/admin/user-roles",
        icon: Tags,
        group: "Data pendukung",
      },
      {
        label: "Manajemen Pembaruan",
        path: "/admin/updates",
        icon: BookOpen,
        group: "Data pendukung",
      },
    ],

    actions: [],
  },
};
