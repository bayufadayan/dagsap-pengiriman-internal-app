import ErrorLayout from "@/layouts/ErrorLayout";

export default function NotFoundPage() {
  return (
    <ErrorLayout code="404" message="Halaman tidak ditemukan" stampLabel="ALAMAT TIDAK DITEMUKAN">
      <p
        className="text-center text-md-start"
        style={{ color: "var(--airmail-ink)", opacity: 0.75 }}
      >
        Sepertinya alamat yang Anda tuju tidak terdaftar dalam sistem. Periksa kembali tautan, atau
        kembali ke halaman utama.
      </p>
    </ErrorLayout>
  );
}
