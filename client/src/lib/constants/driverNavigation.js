import { ClipboardList, ScanLine, Clock3, UserRound } from "lucide-react";

const driverNavigation = [
  { label: "Tugas", path: "/driver/tasks", icon: ClipboardList, end: true },
  { label: "Scan Barang", path: "/driver/scan", icon: ScanLine },
  { label: "Riwayat", path: "/driver/history", icon: Clock3 },
  { label: "Profil", path: "/driver/profile", icon: UserRound },
];

export default driverNavigation;
