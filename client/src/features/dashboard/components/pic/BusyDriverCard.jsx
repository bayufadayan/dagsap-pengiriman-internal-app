import "./BusyDriverCard.css";

import { ArrowRight, Box, ChevronLeft, ChevronRight, ChevronUp, Eye, MapPin } from "lucide-react";
import { useState } from "react";

import getInitials from "@/utils/getInitials";

export default function BusyDriverCard({ driver, isExpanded, onToggle, onViewBox }) {
  const [activeTripIndex, setActiveTripIndex] = useState(0);
  const activeTrip = driver.active_trips[activeTripIndex];
  const hasMultipleTrips = driver.active_trips.length > 1;
  const panelId = `pic-driver-trips-${driver.id}`;

  if (!activeTrip) {
    return null;
  }

  return (
    <article className="busy-driver-card">
      <button
        type="button"
        className="busy-driver-card__toggle"
        aria-expanded={isExpanded}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <div className="busy-driver-card__identity">
          <span className="busy-driver-card__avatar" aria-hidden="true">
            {getInitials(driver.name)}
          </span>
          <div>
            <strong>{driver.name}</strong>
            <span className="busy-driver-card__route-codes">
              <b>{activeTrip.from_location?.code ?? "-"}</b>
              <ArrowRight size={11} aria-hidden="true" />
              <b>{activeTrip.to_location?.code ?? "-"}</b>
            </span>
          </div>
        </div>

        <span className="busy-driver-card__indicator" aria-label="Sedang bertugas">
          <i aria-hidden="true" />
          <ChevronUp className="busy-driver-card__chevron" size={15} aria-hidden="true" />
        </span>
      </button>

      <div id={panelId} className="busy-driver-card__content" hidden={!isExpanded}>
        {hasMultipleTrips && (
          <div className="busy-driver-card__pagination" aria-label="Navigasi box driver">
            <button
              type="button"
              aria-label="Lihat box sebelumnya"
              onClick={() =>
                setActiveTripIndex((current) =>
                  current === 0 ? driver.active_trips.length - 1 : current - 1,
                )
              }
            >
              <ChevronLeft size={15} aria-hidden="true" />
            </button>
            <strong>
              Box {activeTripIndex + 1} dari {driver.active_trips.length}
            </strong>
            <button
              type="button"
              aria-label="Lihat box berikutnya"
              onClick={() =>
                setActiveTripIndex((current) => (current + 1) % driver.active_trips.length)
              }
            >
              <ChevronRight size={15} aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="busy-driver-card__trip">
          <div className="busy-driver-card__box-detail">
            <div className="busy-driver-card__trip-detail">
              <Box size={15} aria-hidden="true" />
              <span>
                <small>Box yang dibawa</small>
                <strong>{activeTrip.box?.name || activeTrip.box?.code}</strong>
                <em>{activeTrip.box?.code}</em>
              </span>
            </div>

            <button
              type="button"
              className="busy-driver-card__view-box-button"
              aria-label={`Lihat daftar shipment ${activeTrip.box?.name || activeTrip.box?.code}`}
              aria-haspopup="dialog"
              onClick={() =>
                onViewBox({
                  ...activeTrip.box,
                  destination_location: activeTrip.to_location,
                })
              }
            >
              <Eye size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="busy-driver-card__trip-detail">
            <MapPin size={15} aria-hidden="true" />
            <span>
              <small>Rute</small>
              <strong>
                {activeTrip.from_location?.name} <ArrowRight size={12} aria-hidden="true" />{" "}
                {activeTrip.to_location?.name}
              </strong>
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
