import "./CourierStatsRow.css";

import { CheckCircle2, ClipboardList, Route } from "lucide-react";

import MyStatsCard from "@/components/ui/MyStatsCard";

export default function CourierStatsRow({ assignedTotal, deliveringTotal, deliveredTotal }) {
  return (
    <section className="courier-dashboard__stats" aria-label="Ringkasan pengantaran courier">
      <MyStatsCard
        label="Menunggu Pengantaran"
        count={assignedTotal}
        icon={ClipboardList}
        variant="primary"
      />
      <MyStatsCard
        label="Sedang Diantar"
        count={deliveringTotal}
        icon={Route}
        variant="info"
      />
      <MyStatsCard
        label="Selesai Hari Ini"
        count={deliveredTotal}
        icon={CheckCircle2}
        variant="warning"
      />
    </section>
  );
}
