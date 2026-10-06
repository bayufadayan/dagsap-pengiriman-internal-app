import "./PicDriverMonitoringPanel.css";

import { UserRoundCheck } from "lucide-react";
import { useState } from "react";

import getInitials from "@/utils/getInitials";

import BusyDriverCard from "./BusyDriverCard";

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
