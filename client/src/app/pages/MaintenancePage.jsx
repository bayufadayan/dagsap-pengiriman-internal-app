import { Wrench } from "lucide-react";

import InfoLayout from "@/layouts/InfoLayout";

export default function MaintenancePage() {
  return (
    <InfoLayout
      title="Sedang Dalam Perbaikan"
      message="Sistem sedang menjalani pemeliharaan terjadwal. Mohon tunggu, layanan akan kembali normal sesaat lagi."
      stampLabel={
        <span className="d-flex flex-column align-items-center gap-1">
          <Wrench size={16} strokeWidth={2.25} />
          SEDANG DIPERBAIKI
        </span>
      }
      showButton={false}
    />
  );
}
