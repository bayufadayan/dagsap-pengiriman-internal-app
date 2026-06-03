import { Home, Package, Plus, Inbox, UserRound } from "lucide-react";

const userNavigation = [
  { label: "Beranda", path: "/user/dashboard", icon: Home, end: true },
  { label: "Pengiriman", path: "/user/shipments", icon: Package },
  { label: "Buat Pengiriman", path: "/user/create-shipment", icon: Plus, isMain: true },
  { label: "Inbox", path: "/user/incoming", icon: Inbox },
  { label: "Profil", path: "/user/profile", icon: UserRound },
];

export default userNavigation;