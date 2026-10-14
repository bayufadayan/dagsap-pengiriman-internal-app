import DashboardSection from "@/features/dashboard/components/DashboardSection";

import PicBoxCard from "./PicBoxCard";
import PicBoxEmptyState from "./PicBoxEmptyState";

export default function PicIncomingTab({
  incomingBoxes,
  completedIncomingBoxes,
  openMenuBoxId,
  onMenuToggle,
  onOpenBox,
  onManageIncoming,
}) {
  return (
    <div
      id="pic-panel-incoming"
      className="pic-dashboard__tab-panel"
      role="tabpanel"
      aria-labelledby="pic-tab-incoming"
    >
      <div className="pic-dashboard__sections">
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
                  onClick={(boxItem) => onOpenBox?.(trip, boxItem)}
                  onManageIncoming={() => onManageIncoming?.(trip)}
                  openMenuBoxId={openMenuBoxId}
                  onMenuToggle={onMenuToggle}
                />
              ))}
            </div>
          ) : (
            <PicBoxEmptyState
              title="Belum ada box masuk aktif"
              description="Box yang sedang menuju atau sudah tiba di lokasi Anda akan tampil di sini."
            />
          )}
        </DashboardSection>

        <DashboardSection
          id="pic-completed-incoming-box-title"
          title="Box Masuk Selesai"
          action={
            <span className="pic-dashboard__section-count">
              {completedIncomingBoxes.length} box
            </span>
          }
        >
          {completedIncomingBoxes.length > 0 ? (
            <div className="pic-dashboard__box-grid">
              {completedIncomingBoxes.map((trip) => (
                <PicBoxCard
                  key={trip.id}
                  box={trip}
                  incoming
                  onClick={(boxItem) => onOpenBox?.(trip, boxItem)}
                />
              ))}
            </div>
          ) : (
            <PicBoxEmptyState
              title="Belum ada box masuk selesai"
              description="Box masuk yang seluruh shipment-nya sudah diproses akan tampil di sini."
            />
          )}
        </DashboardSection>
      </div>
    </div>
  );
}
