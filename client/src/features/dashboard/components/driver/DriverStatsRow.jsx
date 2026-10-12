import { CheckCircle2, Route, Truck } from "lucide-react";

import MyStatsCard from "@/components/ui/MyStatsCard";

export default function DriverStatsRow({ assignedTotal, carryingTotal, completedTotal }) {
  return (
    <section className="driver-dashboard__stats" aria-label="Ringkasan trip driver">
      <MyStatsCard
        label="Box Ditugaskan"
        count={assignedTotal}
        icon={Route}
        variant="primary"
      />
      <MyStatsCard
        label="Dalam Perjalanan"
        count={carryingTotal}
        icon={Truck}
        variant="info"
      />
      <MyStatsCard
        label="Total Trip Selesai"
        count={completedTotal}
        icon={CheckCircle2}
        variant="warning"
      />
    </section>
  );
}
