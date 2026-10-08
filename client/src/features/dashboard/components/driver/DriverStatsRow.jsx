import { CheckCircle2, Route, Truck } from "lucide-react";

import MyStatsCard from "@/components/ui/MyStatsCard";

export default function DriverStatsRow({ todayTotal, carriedTotal, completedTotal }) {
  return (
    <section className="driver-dashboard__stats" aria-label="Ringkasan trip driver">
      <MyStatsCard
        label="Trip Hari Ini"
        count={todayTotal}
        icon={Route}
        variant="primary"
      />
      <MyStatsCard
        label="Dalam Perjalanan"
        count={carriedTotal}
        icon={Truck}
        variant="info"
      />
      <MyStatsCard
        label="Trip Selesai"
        count={completedTotal}
        icon={CheckCircle2}
        variant="warning"
      />
    </section>
  );
}
