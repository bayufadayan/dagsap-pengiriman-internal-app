import ErrorLayout from "@/layouts/ErrorLayout"

export default function ServerErrorPage() {
  return (
    <ErrorLayout code="500" message="Terjadi kesalahan pada server">
      <p className="text-center">Maaf, terjadi kesalahan pada server. Silakan coba lagi nanti.</p>
    </ErrorLayout>
  );
}
