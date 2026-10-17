import { Boxes, History, Inbox, PackagePlus, Plus, Truck, Unlock } from "lucide-react";
import { Link } from "react-router-dom";

import MyButton from "@/components/ui/MyButton";
import MySearchField from "@/components/ui/MySearchField";
import MyStatsCard from "@/components/ui/MyStatsCard";
import DashboardSection from "@/features/dashboard/components/DashboardSection";

import PicBoxCard from "./PicBoxCard";
import PicBoxEmptyState from "./PicBoxEmptyState";

export default function PicLocationTab({
  activeBoxes,
  pickedUpBoxes,
  arrivedBoxes,
  completedBoxes,
  shipmentQueueTotal,
  openMenuBoxId,
  onMenuToggle,
  onOpenBox,
  onOpenSearch,
  onCreateBox,
  onOpenQueue,
  onEditDestination,
  onBoxAction,
  onAddShipment,
  onAssignDriver,
  canEditDestination,
  canManageDriverAssignment,
}) {
  const openBoxCount = activeBoxes.filter((boxItem) => boxItem.status === "open").length;

  return (
    <div
      id="pic-panel-location"
      className="pic-dashboard__tab-panel"
      role="tabpanel"
      aria-labelledby="pic-tab-location"
    >
      <section className="pic-dashboard__stats" aria-label="Ringkasan box lokasi">
        <MyStatsCard label="Box Aktif" count={activeBoxes.length} icon={Boxes} variant="primary" />
        <MyStatsCard label="Box Terbuka" count={openBoxCount} icon={Unlock} variant="info" />
        <MyStatsCard
          label="Dalam Perjalanan"
          count={pickedUpBoxes.length}
          icon={Truck}
          variant="warning"
        />
      </section>

      <section className="pic-dashboard__toolbar" aria-label="Filter dan aksi box">
        <MySearchField
          className="pic-dashboard__search"
          label="Cari box atau shipment"
          showLabel={false}
          placeholder="Cari kode box atau shipment"
          value=""
          readOnly
          onFocus={onOpenSearch}
          aria-haspopup="dialog"
        />

        <MyButton color="blue" className="pic-dashboard__create-button" onClick={onCreateBox}>
          <PackagePlus size={21} strokeWidth={2.25} aria-hidden="true" />
          Buat Box Baru
        </MyButton>
      </section>

      <div className="pic-dashboard__sections">
        <DashboardSection
          id="pic-active-box-title"
          title="Box Operasional"
          action={
            <>
              <button
                type="button"
                className="pic-dashboard__queue-button"
                onClick={() => onOpenQueue()}
              >
                <Inbox size={16} aria-hidden="true" />
                Antrean Shipment
                <span>{shipmentQueueTotal}</span>
              </button>
              <span className="pic-dashboard__section-count">{activeBoxes.length} box</span>
            </>
          }
        >
          {activeBoxes.length > 0 ? (
            <div className="pic-dashboard__box-grid">
              {activeBoxes.map((boxItem) => (
                <PicBoxCard
                  key={boxItem.id}
                  box={boxItem}
                  onClick={onOpenBox}
                  openMenuBoxId={openMenuBoxId}
                  onMenuToggle={onMenuToggle}
                  onEditDestination={onEditDestination}
                  onBoxAction={onBoxAction}
                  onAddShipment={onAddShipment}
                  onAssignDriver={onAssignDriver}
                  canEditDestination={canEditDestination}
                  canManageDriverAssignment={canManageDriverAssignment}
                />
              ))}
            </div>
          ) : (
            <PicBoxEmptyState title="Tidak ada box operasional" description="Tidak ada box aktif.">
              <button type="button" className="pic-dashboard__cta" onClick={onCreateBox}>
                <Plus size={14} strokeWidth={3} aria-hidden="true" />
                Buat Box Baru
              </button>
            </PicBoxEmptyState>
          )}
        </DashboardSection>

        <DashboardSection
          id="pic-picked-up-box-title"
          title="Dalam Perjalanan"
          action={<span className="pic-dashboard__section-count">{pickedUpBoxes.length} box</span>}
        >
          {pickedUpBoxes.length > 0 ? (
            <div className="pic-dashboard__box-grid">
              {pickedUpBoxes.map((boxItem) => (
                <PicBoxCard
                  key={boxItem.id}
                  box={boxItem}
                  onClick={onOpenBox}
                  openMenuBoxId={openMenuBoxId}
                  onMenuToggle={onMenuToggle}
                  onEditDestination={onEditDestination}
                  onBoxAction={onBoxAction}
                  onAddShipment={onAddShipment}
                  onAssignDriver={onAssignDriver}
                  canEditDestination={canEditDestination}
                />
              ))}
            </div>
          ) : (
            <PicBoxEmptyState
              title="Belum ada box dalam perjalanan"
              description="Box yang sudah dibawa driver akan muncul di bagian ini."
            />
          )}
        </DashboardSection>

        <DashboardSection
          id="pic-arrived-box-title"
          title="Sampai Tujuan"
          action={<span className="pic-dashboard__section-count">{arrivedBoxes.length} box</span>}
        >
          {arrivedBoxes.length > 0 ? (
            <div className="pic-dashboard__box-grid">
              {arrivedBoxes.map((boxItem) => (
                <PicBoxCard
                  key={boxItem.id}
                  box={boxItem}
                  onClick={onOpenBox}
                  openMenuBoxId={openMenuBoxId}
                  onMenuToggle={onMenuToggle}
                  onEditDestination={onEditDestination}
                  onBoxAction={onBoxAction}
                  onAddShipment={onAddShipment}
                  onAssignDriver={onAssignDriver}
                  canEditDestination={canEditDestination}
                />
              ))}
            </div>
          ) : (
            <PicBoxEmptyState
              title="Belum ada box yang sampai di tujuan"
              description="Box akan muncul di sini setelah driver menandainya telah sampai di lokasi tujuan."
            />
          )}
        </DashboardSection>

        <DashboardSection
          id="pic-completed-box-title"
          title="Box Selesai"
          action={<span className="pic-dashboard__section-count">{completedBoxes.length} box</span>}
        >
          {completedBoxes.length > 0 ? (
            <div className="pic-dashboard__box-grid">
              {completedBoxes.map((boxItem) => (
                <PicBoxCard
                  key={boxItem.id}
                  box={boxItem}
                  onClick={onOpenBox}
                  openMenuBoxId={openMenuBoxId}
                  onMenuToggle={onMenuToggle}
                  onEditDestination={onEditDestination}
                  onBoxAction={onBoxAction}
                  onAddShipment={onAddShipment}
                  onAssignDriver={onAssignDriver}
                  canEditDestination={canEditDestination}
                />
              ))}
            </div>
          ) : (
            <PicBoxEmptyState
              title="Belum ada box selesai hari ini"
              description={
                "Untuk melihat riwayat box hari sebelumnya, silakan kunjungi menu " + "Riwayat Box"
              }
            >
              <Link
                className="pic-dashboard__cta pic-dashboard__cta--completed"
                onClick={onCreateBox}
                to="/boxes/history"
              >
                <History size={14} strokeWidth={3} aria-hidden="true" />
                Riwayat Box
              </Link>
            </PicBoxEmptyState>
          )}
        </DashboardSection>
      </div>
    </div>
  );
}
