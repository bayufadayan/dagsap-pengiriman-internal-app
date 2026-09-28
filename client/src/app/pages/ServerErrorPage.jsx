import { ServerCrash } from "lucide-react";

import ErrorLayout from "@/layouts/ErrorLayout";

export default function ServerErrorPage({ resetErrorBoundary } = {}) {
  return (
    <ErrorLayout
      code="500"
      message="Terjadi kesalahan pada sistem"
      stampLabel={<ServerCrash size={40} strokeWidth={1.6} />}
      onRetry={resetErrorBoundary ?? (() => window.location.reload())}
    >
      <p>
        Terjadi gangguan saat memproses permintaan Anda. Silakan coba lagi sesaat lagi, atau kembali
        ke halaman utama.
      </p>
    </ErrorLayout>
  );
}
