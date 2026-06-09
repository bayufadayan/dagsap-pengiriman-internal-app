import { Home, ClipboardList, ScanLine, Clock3, UserRound } from "lucide-react";

const driverNavigation = [
  { label: "Beranda", path: "/driver/dashboard", icon: Home, end: true },
  { label: "Tugas", path: "/driver/tasks", icon: ClipboardList },
  { label: "Scan", path: "/driver/scan", icon: ScanLine },
  { label: "Riwayat", path: "/driver/history", icon: Clock3 },
  { label: "Profil", path: "/driver/profile", icon: UserRound },
];

export default driverNavigation;
