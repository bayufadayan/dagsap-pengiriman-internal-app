import { Box, PackagePlus, Route } from "lucide-react";

import DashboardSection from "@/features/dashboard/components/DashboardSection";

import PicBoxEmptyState from "./PicBoxEmptyState";

export default function PicPlottingTab({ driverMonitoring }) {
  return (
    <div
      id="pic-panel-plotting"
      className="pic-dashboard__tab-panel"
      role="tabpanel"
      aria-labelledby="pic-tab-plotting"
    >
      <DashboardSection id="pic-plotting-title" icon={Route} title="Plotting Driver">
        {driverMonitoring.drivers.length > 0 ? (
          <div className="pic-dashboard__plotting">
            {driverMonitoring.drivers.map((driver) => (
              <article key={driver.id} className="pic-dashboard__plotting-driver">
                <header>
                  <div>
                    <strong>{driver.name}</strong>
                    <span>
                      {driver.status === "available"
                        ? "Belum memiliki trip aktif"
                        : `${driver.active_trip_count} trip aktif`}
                    </span>
                  </div>
                  <span
                    className={
                      "pic-dashboard__driver-status " +
                      `pic-dashboard__driver-status--${driver.status}`
                    }
                  >
                    {driver.status === "available" ? "Tersedia" : "Bertugas"}
                  </span>
                </header>

                {driver.active_trips.length > 0 ? (
                  driver.active_trips.map((trip) => (
                    <div key={trip.id} className="pic-dashboard__plotting-box">
                      <Box size={17} aria-hidden="true" />
                      <div>
                        <strong>{trip.box?.code ?? "Box tidak tersedia"}</strong>
                        <span>{trip.to_location?.name ?? "Tujuan tidak tersedia"}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <button type="button" className="pic-dashboard__plotting-empty">
                    <PackagePlus size={16} aria-hidden="true" />
                    Tempatkan Box
                  </button>
                )}
              </article>
            ))}
          </div>
        ) : (
          <PicBoxEmptyState
            title="Belum ada driver aktif"
            description="Driver aktif di lokasi Anda akan tampil di bagian ini."
          />
        )}
      </DashboardSection>
    </div>
  );
}
