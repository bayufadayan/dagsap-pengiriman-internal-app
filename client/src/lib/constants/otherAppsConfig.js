import { ClipboardCheck, FileSignature, FileText, ListOrdered, UserRoundCog, UsersRound } from "lucide-react";

export const baTabs = [
  { id: "role", label: "Role", icon: UserRoundCog },
  { id: "type", label: "Type", icon: FileText },
  { id: "flow", label: "Flow", icon: ListOrdered },
  { id: "mapping", label: "Mapping PIC", icon: UsersRound },
];

export const barTabs = [
  { id: "access", label: "Access", icon: UserRoundCog },
  { id: "type", label: "Type Config", icon: FileText },
];

export const baPanels = {
  type: {
    title: "Daftar Type",
    description: "Atur tipe, template, dan field Berita Acara.",
    action: "Tambah Type",
    columns: ["Code", "Nama Type", "Template", "Fields", "Status", "Aksi"],
  },
  flow: {
    title: "Flow Verifikasi",
    description: "Atur urutan dan role pada setiap tahap verifikasi.",
    action: "Buat Flow",
    columns: ["Nama Flow", "Step Approval", "Status", "Default", "Aksi"],
  },
  mapping: {
    title: "Mapping PIC",
    description: "Tentukan PIC Verifikator untuk setiap tahap pada flow.",
    action: "Buat Mapping PIC",
    columns: ["Nama Mapping", "PIC per Step", "Status", "Default", "Aksi"],
  },
};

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
