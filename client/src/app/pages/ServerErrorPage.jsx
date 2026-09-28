import ErrorLayout from "@/layouts/ErrorLayout";

export default function ServerErrorPage() {
  return (
    <ErrorLayout code="500" message="Terjadi kesalahan pada server" stampLabel="TERJADI KESALAHAN">
      <p
        className="text-center text-md-start"
        style={{ color: "var(--airmail-ink)", opacity: 0.75 }}
      >
        Maaf, ada gangguan saat memproses permintaan Anda. Tim kami sudah diberi tahu — silakan coba
        lagi sesaat lagi.
      </p>
    </ErrorLayout>
  );
}

/**
 * Developer Notes:
 *
 * Kemungkinan tombol "Kembali ke halaman utama" di "ErrorLayout"
 * tidak akan bisa dipencet karena saat ini ServerErrorPage
 * digunakan sebagai ErrorBoundary di atas BrowserRouter sehingga
 * tidak dapat menangkap konteks router. Saat ini, solusi belum
 * diperbaiki karena tidak terlalu urgent.
 *
 * Solusi:
 * - Pindahkan error boundary ke dalam BrowserRouter, namun ini tidak
 *   saya rekomendasikan
 * - Menggunakan document navigate langsung replace ke route "/"
 *   (window.location.href = "/") sebagai fallback di luar router context
 */
