import { useEffect } from "react";
import { matchPath, useLocation } from "react-router-dom";

const pageTitles = {
  // Public
  "/login": "Masuk",
  "/about": "Tentang SPID",
  "/forbidden": "Akses Ditolak",

  // General
  "/shipments": "Daftar Pengiriman",
  "/shipments/:id": "Detail Pengiriman",
  "/profile": "Profil Saya",
  "/profile/me": "Profil Saya",
  "/updates": "Pembaruan SPID",
  "/updates/:id": "Detail Pembaruan",

  // History
  "/boxes/history": "Riwayat Box",
  "/driver-trips/history": "Riwayat Trip",
  "/courier/history": "Riwayat Antar",

  // Dashboard
  "/dashboard": "Dashboard",
  "/dashboard/user": "Dashboard",
  "/dashboard/pic": "Dashboard",
  "/dashboard/driver": "Dashboard",
  "/dashboard/courier": "Dashboard",

  // Super Admin
  "/admin/dashboard": "Dashboard Admin",
  "/admin/updates": "Manajemen Pembaruan",
  "/admin/updates/new": "Tambah Pembaruan",
  "/admin/updates/:id/edit": "Edit Pembaruan",
  "/admin/updates/:id": "Detail Pembaruan Admin",
  "/admin/activity": "Aktivitas Admin",
  "/admin/users": "Manajemen Pengguna",
  "/admin/users/:id": "Detail Pengguna",
  "/admin/locations": "Manajemen Lokasi",
  "/admin/locations/:id": "Detail Lokasi",
  "/admin/shipments": "Manajemen Pengiriman",
  "/admin/shipments/:id": "Detail Pengiriman Admin",
  "/admin/driver-trips": "Manajemen Perjalanan",
  "/admin/driver-trips/:id": "Detail Perjalanan Admin",
  "/admin/boxes": "Manajemen Box",
  "/admin/boxes/:id": "Detail Box",
  "/admin/tracking": "Tracking",
  "/admin/image-gallery": "Galeri Foto",
  "/admin/image-gallery/:id": "Detail Foto",
  "/admin/code-sequences": "Urutan Kode",
  "/admin/code-sequences/:id": "Detail Urutan Kode",
  "/admin/delivery-proofs": "Bukti Pengiriman",
  "/admin/delivery-proofs/:id": "Detail Bukti Pengiriman",
  "/admin/pickup-cancellations": "Pembatalan Pickup",
  "/admin/pickup-cancellations/:id": "Detail Pembatalan Pickup",
  "/admin/user-roles": "Role User",
  "/admin/ba-settings": "Pengaturan Berita Acara",
  "/admin/bar-settings": "Pengaturan Laporan Audit",

  // Other Apps
  "/apps": "Aplikasi lain",
  "/apps/berita-acara": "Berita Acara",
  "/apps/berita-acara/create": "Buat Berita Acara",
  "/apps/berita-acara/:id/revisi": "Perbaiki Berita Acara",
  "/apps/berita-acara/:id": "Detail Berita Acara",
  "/apps/laporan-audit": "Laporan Audit",
  "/apps/laporan-audit/:id": "Detail Laporan Audit",

  // Preview
  "/preview": "Preview",
  "/preview/shipment-detail": "Preview Detail Pengiriman",
  "/preview/dasboard-users": "Preview Dashboard User",
};

export default function PageTitle() {
  const location = useLocation();

  useEffect(() => {
    const matchedPath = Object.keys(pageTitles).find((path) =>
      matchPath({ path, end: true }, location.pathname),
    );

    const title = pageTitles[matchedPath] || "Halaman Tidak Ditemukan";

    document.title = `${title} | SPID Dagsap`;
  }, [location.pathname]);

  return null;
}
