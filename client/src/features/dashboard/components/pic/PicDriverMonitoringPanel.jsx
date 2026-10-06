import "./PicDriverMonitoringPanel.css";

import { useState } from "react";

import getInitials from "@/utils/getInitials";

import BusyDriverCard from "./BusyDriverCard";

export default function PicDriverMonitoringPanel({ data, onViewBox }) {
  const busyDrivers = data.drivers.filter((driver) => driver.status === "busy");
  const availableDrivers = data.drivers.filter((driver) => driver.status === "available");
  const [expandedDriverId, setExpandedDriverId] = useState(null);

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
              onViewBox={onViewBox}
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
            <article
              key={driver.id}
              className="pic-driver-monitor__available-card"
              title={driver.name}
            >
              <span className="pic-driver-monitor__avatar" aria-hidden="true">
                {getInitials(driver.name)}
              </span>
              <strong>{driver.name.split(/\s+/)[0]}</strong>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
