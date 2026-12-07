import PageHeader from "@/components/shared/page-header/PageHeader";

export default function BeritaAcaraPage() {
  return (
    <PageHeader
      title="Berita Acara"
      description="Buat berita acara secara praktis."
      breadcrumbs={[
        { label: "Dashboard", to: "/dashboard" },
        { label: "Aplikasi Lain", to: "/apps" },
        { label: "Berita Acara" },
      ]}
      backLabel="Kembali"
      onBack={() => {
        window.history.back();
      }}
    />
  );
}
