import {
  BookOpen,
  Box,
  Boxes,
  Building2,
  Camera,
  ClipboardCheck,
  FileCog,
  FileImage,
  History,
  House,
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
        icon: House,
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
        icon: House,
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
        icon: House,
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
        icon: House,
        group: "Main menu",
      },
      {
        label: "Locations",
        path: "/admin/locations",
        icon: Building2,
        group: "Core entities management",
      },
      {
        label: "Users",
        path: "/admin/users",
        icon: Users,
        group: "Core entities management",
      },
      {
        label: "Shipments",
        path: "/admin/shipments",
        icon: Package,
        group: "Core entities management",
      },
      {
        label: "Boxes",
        path: "/admin/boxes",
        icon: Boxes,
        group: "Core entities management",
      },
      {
        label: "Driver Trips",
        path: "/admin/driver-trips",
        icon: Route,
        group: "Core entities management",
      },
      {
        label: "Trackings",
        path: "/admin/tracking",
        icon: Truck,
        group: "Core entities management",
      },
      {
        label: "Updates",
        path: "/admin/updates",
        icon: BookOpen,
        group: "Core entities management",
      },
      {
        label: "Image Gallery",
        path: "/admin/image-gallery",
        icon: FileImage,
        group: "Third party management",
      },
      {
        label: "Code Sequences",
        path: "/admin/code-sequences",
        icon: ListOrdered,
        group: "Secondary Tables Management (A-Z)",
      },
      {
        label: "Delivery Proof",
        path: "/admin/delivery-proofs",
        icon: Camera,
        group: "Secondary Tables Management (A-Z)",
      },
      {
        label: "Pickup Cancellation",
        path: "/admin/pickup-cancellations",
        icon: ClipboardCheck,
        group: "Secondary Tables Management (A-Z)",
      },
      {
        label: "User Role",
        path: "/admin/user-roles",
        icon: Tags,
        group: "Secondary Tables Management (A-Z)",
      },
      {
        label: "Berita Acara Settings",
        path: "/admin/ba-settings",
        icon: FileCog,
        group: "Other Apps",
      },
      {
        label: "Audit Report Settings",
        path: "/admin/bar-settings",
        icon: ClipboardCheck,
        group: "Other Apps",
      },
    ],

    actions: [],
  },
};
