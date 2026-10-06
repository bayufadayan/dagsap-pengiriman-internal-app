import "./PicDriverMonitoringPanel.css";

import { Circle, MapPin, Truck, UserRoundCheck } from "lucide-react";

export default function PicDriverMonitoringPanel({ data }) {
  return (
    <div className="pic-driver-monitor">
      <div className="pic-driver-monitor__summary">
        <div>
          <strong>{data.summary.drivers.available}</strong>
          <span>Driver tersedia</span>
        </div>

        <div>
          <strong>{data.summary.drivers.busy}</strong>
          <span>Sedang bertugas</span>
        </div>
      </div>

      <div className="pic-driver-monitor__list">
        {data.drivers.map((driver) => (
          <article key={driver.id} className="pic-driver-monitor__item">
            <div className="pic-driver-monitor__identity">
              <span className="pic-driver-monitor__avatar">{driver.name.charAt(0)}</span>

              <div>
                <strong>{driver.name}</strong>
                <span>{driver.position || "Driver"}</span>
              </div>
            </div>

            <span
              className={`pic-driver-monitor__status pic-driver-monitor__status--${driver.status}`}
            >
              <Circle size={8} fill="currentColor" aria-hidden="true" />
              {driver.status === "available" ? "Tersedia" : "Bertugas"}
            </span>

            {driver.active_trips.map((trip) => (
              <div key={trip.id} className="pic-driver-monitor__trip">
                <div>
                  <Truck size={15} aria-hidden="true" />
                  <strong>{trip.box?.code}</strong>
                </div>

                <span>
                  <MapPin size={14} aria-hidden="true" />
                  {trip.to_location?.name}
                </span>
              </div>
            ))}

            {driver.active_trips.length === 0 && (
              <div className="pic-driver-monitor__available">
                <UserRoundCheck size={15} aria-hidden="true" />
                Belum ada trip aktif
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
