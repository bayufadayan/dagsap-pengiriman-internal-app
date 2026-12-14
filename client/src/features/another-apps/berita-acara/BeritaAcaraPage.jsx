import PageHeader from "@/components/shared/page-header/PageHeader";

export default function BeritaAcaraPage() {
  return (
    <div>
      <PageHeader
        title="Berita Acara"
        description="Kelola dan pantau berita acara Anda."
        breadcrumbs={[
          { label: "Dashboard", to: "/dashboard" },
          { label: "Aplikasi Lain", to: "/apps" },
          { label: "Berita Acara" },
        ]}
        backLabel="Kembali"
        onBack={() => window.history.back()}
      />
    </div>
  );
}
