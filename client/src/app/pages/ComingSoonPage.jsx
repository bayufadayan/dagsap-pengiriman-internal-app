import { Truck } from "lucide-react";

import InfoLayout from "@/layouts/InfoLayout";

export default function ComingSoonPage() {
  return (
    <InfoLayout
      title="Segera Hadir"
      message="Halaman ini sedang dalam perjalanan dan belum dapat diakses. Nantikan pembaruannya."
      stampLabel={
        <span className="d-flex flex-column align-items-center gap-1">
          <Truck size={16} strokeWidth={2.25} />
          COMING <br /> SOON
        </span>
      }
    />
  );
}
