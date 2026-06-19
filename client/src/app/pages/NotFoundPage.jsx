import ErrorLayout from "@/layouts/ErrorLayout"

export default function NotFoundPage() {
    return (
        <ErrorLayout code="404" message="Halaman tidak ditemukan">
            <p className="text-center">Maaf, halaman yang Anda cari tidak ditemukan.</p>
        </ErrorLayout>
    )
}
