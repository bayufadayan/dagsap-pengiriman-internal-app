import { ClipboardCheck, FileSignature, FileText, UserRoundCog } from "lucide-react";

export const baTabs = [
  { id: "role", label: "Role", icon: UserRoundCog },
  { id: "type", label: "Type", icon: FileText },
];

export const barTabs = [
  { id: "access", label: "Access", icon: UserRoundCog },
  { id: "type", label: "Type Config", icon: FileText },
];

export const otherAppsConfig = {
  berita_acara: {
    name: "Berita Acara",
    icon: FileSignature,
    color: "#185ABD",
    url: "/apps/berita-acara",
  },
  branch_audit_reports: {
    name: "Laporan Audit",
    icon: ClipboardCheck,
    color: "#198754",
    url: "/apps/laporan-audit",
  },
};
