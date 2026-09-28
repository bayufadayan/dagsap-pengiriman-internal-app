import { Lock } from "lucide-react";
import ErrorLayout from "@/layouts/ErrorLayout";

export default function ForbiddenPage() {
  return (
    <ErrorLayout
      code="403"
      message="Akses ditolak"
      stampLabel={
        <span className="d-flex flex-column align-items-center gap-1">
          <Lock size={16} strokeWidth={2.25} />
          AKSES DITOLAK
        </span>
      }
    >
      <p
        className="text-center text-md-start"
        style={{ color: "var(--airmail-ink)", opacity: 0.75 }}
      >
        Anda tidak memiliki izin untuk mengakses halaman ini. Jika menurut Anda ini sebuah
        kesalahan, hubungi admin terkait peran akses Anda.
      </p>
    </ErrorLayout>
  );
}
