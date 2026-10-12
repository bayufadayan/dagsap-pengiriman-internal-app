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
  
  // Dashboard
  "/dashboard": "Dashboard",
  "/dashboard/user": "Dashboard",
  "/dashboard/pic": "Dashboard",
  "/dashboard/driver": "Dashboard",
  "/dashboard/courier": "Dashboard",

  // Super Admin
  "/admin/dashboard": "Dashboard Admin",
  "/admin/users": "Manajemen Pengguna",
  "/admin/locations": "Manajemen Lokasi",
  "/admin/shipments": "Manajemen Pengiriman",
  "/admin/driver-trips": "Manajemen Perjalanan",
  "/admin/boxes": "Manajemen Box",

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
