import InfoLayout from "@/layouts/InfoLayout";

export default function MaintenancePage() {
  return (
    <InfoLayout
      title="Sedang Dalam Perbaikan"
      message="Sistem sedang menjalani pemeliharaan terjadwal. Mohon tunggu, layanan akan kembali normal sesaat lagi."
      showButton={false}
    />
  );
}
