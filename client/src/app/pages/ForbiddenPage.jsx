import "./ForbiddenPage.css";

import { ShieldX } from "lucide-react";
import { useLocation } from "react-router-dom";

import ErrorLayout from "@/layouts/ErrorLayout";

export default function ForbiddenPage() {
  const location = useLocation();
  const forbiddenUrl = location.state?.from;

  return (
    <ErrorLayout
      code="403"
      message="Akses ditolak"
      stampLabel={<ShieldX size={40} strokeWidth={1.6} />}
    >
      <p>
        Anda tidak memiliki izin untuk mengakses halaman ini. Jika menurut Anda ini sebuah
        kesalahan, hubungi admin terkait peran akses Anda.
      </p>
      {forbiddenUrl && (
        <div className="forbidden-page__url">
          <span className="forbidden-page__url-label">Halaman yang dituju</span>
          <a
            className="forbidden-page__url-link"
            href={`${import.meta.env.VITE_APP_URL}${forbiddenUrl}`}
          >
            {import.meta.env.VITE_APP_URL}
            {forbiddenUrl}
          </a>
        </div>
      )}
    </ErrorLayout>
  );
}
