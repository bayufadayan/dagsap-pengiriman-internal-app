import "./PicDashboard.css";

import {
  Box,
  Boxes,
  Inbox,
  PackageOpen,
  PackagePlus,
  Route,
  Truck,
  UserRoundCheck,
} from "lucide-react";
import { useMemo, useState } from "react";

import PageHeader from "@/components/shared/page-header/PageHeader";
import MyButton from "@/components/ui/MyButton";
import MySearchField from "@/components/ui/MySearchField";
import MyStatsCard from "@/components/ui/MyStatsCard";
import DashboardSection from "@/features/dashboard/components/DashboardSection";

import PicBoxCard from "../components/pic/PicBoxCard";
import {
  PicBoxShipmentsModal,
  PicSearchModal,
  PicShipmentQueueModal,
} from "../components/pic/PicDashboardModals";
import PicDashboardTabs from "../components/pic/PicDashboardTabs";
import PicDriverMonitoringPanel from "../components/pic/PicDriverMonitoringPanel";
import {
  picBoxShipmentsDummy,
  picDriverMonitoringDummy,
  picManageDummy,
  picShipmentQueueDummy,
} from "../data/picDashboardDummy";

export default function PicDashboardPage() {
  const [activeTab, setActiveTab] = useState("location");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [selectedBox, setSelectedBox] = useState(null);

  const activeBoxes = picManageDummy.boxes.active;
  const pickedUpBoxes = picManageDummy.boxes.picked_up;
  const incomingBoxes = picManageDummy.incoming.active;

  const tabCounts = {
    location: activeBoxes.length + pickedUpBoxes.length,
    incoming: incomingBoxes.length,
    plotting: picDriverMonitoringDummy.summary.active_trips.total,
  };

  const allSearchableBoxes = useMemo(
    () => [
      ...picManageDummy.boxes.active,
      ...picManageDummy.boxes.picked_up,
      ...picManageDummy.boxes.completed,
    ],
    [],
  );

  function handleOpenBox(box) {
    setSelectedBox(box);
  }

  return (
    <div className="pic-dashboard">
      <PageHeader
        title="Dashboard"
        description={`Kelola box dan proses pengiriman di ${picManageDummy.location.name}.`}
        action={
          <span className="pic-dashboard__location">
            <Box size={16} aria-hidden="true" />
            {picManageDummy.location.name}
          </span>
        }
      />

      <section className="pic-dashboard__stats" aria-label="Ringkasan operasional PIC">
        <MyStatsCard label="Box Aktif" count={activeBoxes.length} icon={Boxes} variant="primary" />

        <MyStatsCard
          label="Antrean Shipment"
          count={picShipmentQueueDummy.summary.total}
          icon={Inbox}
          variant="info"
        />

        <MyStatsCard
          label="Box Masuk"
          count={incomingBoxes.length}
          icon={PackageOpen}
          variant="warning"
        />

        <MyStatsCard
          label="Driver Tersedia"
          count={picDriverMonitoringDummy.summary.drivers.available}
          icon={UserRoundCheck}
          variant="neutral"
        />
      </section>

      <section className="pic-dashboard__actions" aria-label="Aksi dashboard PIC">
        <MySearchField
          label="Cari box atau shipment"
          showLabel={false}
          placeholder="Cari box atau shipment"
          value=""
          readOnly
          onFocus={() => setIsSearchOpen(true)}
          aria-haspopup="dialog"
        />

        <MyButton color="red" className="pic-dashboard__create-button" onClick={() => {}}>
          <PackagePlus size={19} aria-hidden="true" />
          Buat Box
        </MyButton>

        <button
          type="button"
          className="pic-dashboard__queue-button"
          onClick={() => setIsQueueOpen(true)}
        >
          <Inbox size={18} aria-hidden="true" />
          Antrean Shipment
          <span>{picShipmentQueueDummy.summary.total}</span>
        </button>
      </section>

      <PicDashboardTabs activeTab={activeTab} onChange={setActiveTab} counts={tabCounts} />

      <div className="pic-dashboard__workspace">
        <div className="pic-dashboard__main">
          {activeTab === "location" && (
            <>
              <DashboardSection id="pic-active-box-title" icon={Boxes} title="Box Aktif">
                <div className="pic-dashboard__box-grid">
                  {activeBoxes.map((box) => (
                    <PicBoxCard key={box.id} box={box} onClick={handleOpenBox} />
                  ))}
                </div>
              </DashboardSection>

              <DashboardSection id="pic-picked-up-box-title" icon={Truck} title="Dalam Perjalanan">
                <div className="pic-dashboard__box-grid">
                  {pickedUpBoxes.map((box) => (
                    <PicBoxCard key={box.id} box={box} onClick={handleOpenBox} />
                  ))}
                </div>
              </DashboardSection>
            </>
          )}

          {activeTab === "incoming" && (
            <DashboardSection id="pic-incoming-box-title" icon={PackageOpen} title="Box Masuk">
              <div className="pic-dashboard__box-grid">
                {incomingBoxes.map((trip) => (
                  <PicBoxCard key={trip.id} box={trip} incoming onClick={handleOpenBox} />
                ))}
              </div>
            </DashboardSection>
          )}

          {activeTab === "plotting" && (
            <DashboardSection id="pic-plotting-title" icon={Route} title="Plotting Driver">
              <div className="pic-dashboard__plotting">
                {picDriverMonitoringDummy.drivers.map((driver) => (
                  <article key={driver.id} className="pic-dashboard__plotting-driver">
                    <header>
                      <div>
                        <strong>{driver.name}</strong>
                        <span>
                          {driver.status === "available"
                            ? "Tersedia"
                            : `${driver.active_trip_count} trip aktif`}
                        </span>
                      </div>

                      <span
                        className={`pic-dashboard__driver-dot pic-dashboard__driver-dot--${driver.status}`}
                      />
                    </header>

                    {driver.active_trips.length > 0 ? (
                      driver.active_trips.map((trip) => (
                        <div key={trip.id} className="pic-dashboard__plotting-box">
                          <Box size={16} aria-hidden="true" />

                          <div>
                            <strong>{trip.box.code}</strong>
                            <span>{trip.to_location.name}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <button type="button" className="pic-dashboard__plotting-empty">
                        + Tempatkan box
                      </button>
                    )}
                  </article>
                ))}
              </div>
            </DashboardSection>
          )}
        </div>

        <aside className="pic-dashboard__aside">
          <DashboardSection
            id="pic-driver-monitoring-title"
            icon={UserRoundCheck}
            title="Monitoring Driver"
          >
            <PicDriverMonitoringPanel data={picDriverMonitoringDummy} />
          </DashboardSection>
        </aside>
      </div>

      {isSearchOpen && (
        <PicSearchModal
          boxes={allSearchableBoxes}
          queue={picShipmentQueueDummy}
          onClose={() => setIsSearchOpen(false)}
        />
      )}

      {isQueueOpen && (
        <PicShipmentQueueModal
          queue={picShipmentQueueDummy}
          onClose={() => setIsQueueOpen(false)}
        />
      )}

      {selectedBox && (
        <PicBoxShipmentsModal
          data={{
            ...picBoxShipmentsDummy,
            box: {
              ...picBoxShipmentsDummy.box,
              ...selectedBox,
            },
          }}
          onClose={() => setSelectedBox(null)}
        />
      )}
    </div>
  );
}
