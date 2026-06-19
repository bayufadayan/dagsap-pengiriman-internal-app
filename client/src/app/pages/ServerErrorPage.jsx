import ErrorLayout from "@/layouts/ErrorLayout"

export default function ServerErrorPage() {
    return (
        <ErrorLayout code="500" message="Terjadi kesalahan pada server">
            <p className="text-center">Maaf, terjadi kesalahan pada server. Silakan coba lagi nanti.</p>
        </ErrorLayout>
    );
}

/**
 * Developer Notes:
 * 
 * Kemungkinan tombol "Kembali ke halaman utama di "errorlayout"
 * Tidak akan bisa di pencet karena saat ini server error page
 * Digunakan menjadi ErrorBoundary diatas BrowserRouter sehingga
 * tidak dapat menangkap konteks. Saat ini, solusi belum diperbaiki karena 
 * Tidak terlalu urgent.
 * 
 * Solusi:
 * - Pindahkan error boundary ke dalam BrowserRouter, namun ini tidak saya rekomendasikan
 * - Membuat document.naviagte langsung replace ke route "/"
 * 
 */
