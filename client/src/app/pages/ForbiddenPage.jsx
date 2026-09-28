import { ShieldX } from "lucide-react";

import ErrorLayout from "@/layouts/ErrorLayout";

export default function ForbiddenPage() {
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
    </ErrorLayout>
  );
}
