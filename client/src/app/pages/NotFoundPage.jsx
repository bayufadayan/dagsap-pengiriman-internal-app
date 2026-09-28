import { MapPinOff } from "lucide-react";

import ErrorLayout from "@/layouts/ErrorLayout";

export default function NotFoundPage() {
  return (
    <ErrorLayout
      code="404"
      message="Halaman tidak ditemukan"
      stampLabel={<MapPinOff size={40} strokeWidth={1.6} />}
    >
      <p>
        Sepertinya alamat yang Anda tuju tidak terdaftar dalam sistem. Periksa kembali tautan, atau
        kembali ke halaman utama.
      </p>
    </ErrorLayout>
  );
}
