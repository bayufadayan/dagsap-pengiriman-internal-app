import {
  Boxes,
  LockKeyhole,
  PackageCheck,
  PackageOpen,
  PackageX,
  Route,
  Trash2,
  Truck,
  Unlock,
  UnlockKeyhole,
  UserRound,
  UserX,
} from "lucide-react";

export const BOX_STATUS_CONFIG = {
  open: {
    label: "Terbuka",
    icon: Unlock,
    tone: "open",
  },
  locked: {
    label: "Terkunci",
    icon: LockKeyhole,
    tone: "locked",
  },
  assigned: {
    label: "Siap dijemput",
    icon: UserRound,
    tone: "locked",
  },
  picked_up: {
    label: "Dibawa Driver",
    icon: Truck,
    tone: "picked_up",
  },
  arrived: {
    label: "Sampai Tujuan",
    icon: PackageCheck,
    tone: "arrived",
  },
  completed: {
    label: "Selesai",
    icon: PackageCheck,
    tone: "completed",
  },
};

export const PIC_ACTION_CONFIG = {
  lock: {
    title: "Kunci Box",
    description:
      "Setelah dikunci, isi dan detail box tidak dapat diubah sampai box dibuka kembali.",
    confirmLabel: "Kunci Box",
    submittingLabel: "Mengunci...",
    icon: LockKeyhole,
    tone: "primary",
  },
  unlock: {
    title: "Buka Kunci Box",
    description: "Box akan dibuka kembali sehingga isi dan detailnya dapat diperbarui.",
    confirmLabel: "Buka Kunci",
    submittingLabel: "Membuka...",
    icon: UnlockKeyhole,
    tone: "primary",
  },
  empty: {
    title: "Kosongkan Box",
    description:
      "Semua shipment akan dikeluarkan dari box dan dikembalikan ke antrean. Tindakan ini tidak menghapus shipment.",
    confirmLabel: "Kosongkan Box",
    submittingLabel: "Mengosongkan...",
    icon: PackageX,
    tone: "danger",
  },
  delete: {
    title: "Hapus Box",
    description: "Box akan dihapus permanen. Pastikan box sudah kosong sebelum melanjutkan.",
    confirmLabel: "Hapus Box",
    submittingLabel: "Menghapus...",
    icon: Trash2,
    tone: "danger",
  },
  cancel_assignment: {
    title: "Batalkan Penugasan",
    description:
      "Driver dan kenek akan dilepas dari box. Box kembali ke status terkunci dan dapat ditugaskan ulang.",
    confirmLabel: "Batalkan Penugasan",
    submittingLabel: "Membatalkan...",
    icon: UserX,
    tone: "danger",
  },
};

export const MENU_POPPER_CONFIG = {
  strategy: "absolute",
  modifiers: [
    {
      name: "offset",
      options: { offset: [0, 6] },
    },
    {
      name: "preventOverflow",
      options: { boundary: "viewport", padding: 8 },
    },
  ],
};

export const PIC_TABS = [
  {
    id: "location",
    label: "Box Lokasi",
    icon: Boxes,
  },
  {
    id: "incoming",
    label: "Box Masuk",
    icon: PackageOpen,
  },
  {
    id: "plotting",
    label: "Plotting Driver",
    icon: Route,
  },
];

export const OPERATION_MODE_OPTIONS = [
  { value: "standard", label: "Standar" },
  { value: "pic_less", label: "Tanpa PIC" },
];

export const PICKUP_METHOD_OPTIONS = [
  { value: "pic_assigned", label: "Ditugaskan oleh PIC" },
  { value: "driver_self_service", label: "Diambil mandiri oleh driver" },
];

export function getRoleLabel(role) {
  const labels = {
    user: "User",
    pic: "PIC",
    driver: "Driver",
    courier: "Kurir",
    super_admin: "Super Admin",
  };

  return labels[role] ?? role ?? "-";
}

export const MINIMUM_SEARCH_LENGTH = 2;
export const PAGE_LIMIT = 10;

export const variantClasses = {
  incoming: {
    root: "incoming-shipment-card__media",
    image: "incoming-shipment-card__thumbnail",
    icon: "incoming-shipment-card__category-icon",
  },
  myShipment: {
    root: "my-shipment-card__media",
    image: "my-shipment-card__thumbnail",
    icon: "my-shipment-card__icon",
  },
  tracking: {
    root: "tracking-shipment-panel__shipment-media",
    image: "tracking-shipment-panel__shipment-thumbnail",
    icon: "tracking-shipment-panel__shipment-icon",
  },
};
