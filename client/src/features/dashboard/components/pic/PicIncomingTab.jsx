import DashboardSection from "@/features/dashboard/components/DashboardSection";

import PicBoxCard from "./PicBoxCard";
import PicBoxEmptyState from "./PicBoxEmptyState";

export default function PicIncomingTab({
  incomingBoxes,
  openMenuBoxId,
  onMenuToggle,
  onOpenBox,
}) {
  return (
    <div
      id="pic-panel-incoming"
      className="pic-dashboard__tab-panel"
      role="tabpanel"
      aria-labelledby="pic-tab-incoming"
    >
      <DashboardSection
        id="pic-incoming-box-title"
        title="Box Masuk"
        action={<span className="pic-dashboard__section-count">{incomingBoxes.length} box</span>}
      >
        {incomingBoxes.length > 0 ? (
          <div className="pic-dashboard__box-grid">
            {incomingBoxes.map((trip) => (
              <PicBoxCard
                key={trip.id}
                box={trip}
                incoming
                onClick={onOpenBox}
                openMenuBoxId={openMenuBoxId}
                onMenuToggle={onMenuToggle}
              />
            ))}
          </div>
        ) : (
          <PicBoxEmptyState
            title="Belum ada box masuk"
            description="Box yang menuju lokasi Anda akan tampil di bagian ini."
          />
        )}
      </DashboardSection>
    </div>
  );
}
