import "./PicDriverMonitoringPanel.css";

import {
  ArrowRight,
  Box,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  MapPin,
  UserRoundCheck,
} from "lucide-react";
import { useState } from "react";

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function BusyDriverCard({ driver, isExpanded, onToggle }) {
  const [activeTripIndex, setActiveTripIndex] = useState(0);
  const activeTrip = driver.active_trips[activeTripIndex];
  const hasMultipleTrips = driver.active_trips.length > 1;
  const panelId = `pic-driver-trips-${driver.id}`;

  if (!activeTrip) {
    return null;
  }

  return (
    <article className="pic-driver-monitor__busy-card">
      <button
        type="button"
        className="pic-driver-monitor__busy-toggle"
        aria-expanded={isExpanded}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <div className="pic-driver-monitor__identity">
          <span className="pic-driver-monitor__avatar" aria-hidden="true">
            {getInitials(driver.name)}
          </span>
          <div>
            <strong>{driver.name}</strong>
            <span className="pic-driver-monitor__route-codes">
              <b>{activeTrip.from_location?.code ?? "-"}</b>
              <ArrowRight size={11} aria-hidden="true" />
              <b>{activeTrip.to_location?.code ?? "-"}</b>
            </span>
          </div>
        </div>

        <span className="pic-driver-monitor__busy-indicator" aria-label="Sedang bertugas">
          <i aria-hidden="true" />
          <ChevronUp
            className="pic-driver-monitor__chevron"
            size={15}
            aria-hidden="true"
          />
        </span>
      </button>

      <div id={panelId} className="pic-driver-monitor__busy-content" hidden={!isExpanded}>
        {hasMultipleTrips && (
          <div className="pic-driver-monitor__pagination" aria-label="Navigasi box driver">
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

        <div className="pic-driver-monitor__trip">
          <div className="pic-driver-monitor__trip-detail">
            <Box size={15} aria-hidden="true" />
            <span>
              <small>Box yang dibawa</small>
              <strong>{activeTrip.box?.name || activeTrip.box?.code}</strong>
              <em>{activeTrip.box?.code}</em>
            </span>
          </div>

          <div className="pic-driver-monitor__trip-detail">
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

export default function PicDriverMonitoringPanel({ data }) {
  const busyDrivers = data.drivers.filter((driver) => driver.status === "busy");
  const availableDrivers = data.drivers.filter((driver) => driver.status === "available");
  const [expandedDriverId, setExpandedDriverId] = useState(busyDrivers[0]?.id ?? null);

  return (
    <div className="pic-driver-monitor">
      <section className="pic-driver-monitor__group" aria-labelledby="pic-busy-drivers-title">
        <div className="pic-driver-monitor__group-heading">
          <h3 id="pic-busy-drivers-title">Sedang bertugas</h3>
          <span>{busyDrivers.length}</span>
        </div>

        <div className="pic-driver-monitor__busy-list">
          {busyDrivers.map((driver) => (
            <BusyDriverCard
              key={driver.id}
              driver={driver}
              isExpanded={expandedDriverId === driver.id}
              onToggle={() =>
                setExpandedDriverId((current) => (current === driver.id ? null : driver.id))
              }
            />
          ))}
        </div>
      </section>

      <section className="pic-driver-monitor__group" aria-labelledby="pic-available-drivers-title">
        <div className="pic-driver-monitor__group-heading">
          <h3 id="pic-available-drivers-title">Tersedia</h3>
          <span>{availableDrivers.length}</span>
        </div>

        <div className="pic-driver-monitor__available-list">
          {availableDrivers.map((driver) => (
            <article key={driver.id} className="pic-driver-monitor__available-card">
              <span className="pic-driver-monitor__avatar" aria-hidden="true">
                {getInitials(driver.name)}
              </span>
              <div>
                <strong>{driver.name}</strong>
                <span>{driver.position || "Driver"}</span>
              </div>
              <UserRoundCheck size={16} aria-label="Tersedia" />
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
