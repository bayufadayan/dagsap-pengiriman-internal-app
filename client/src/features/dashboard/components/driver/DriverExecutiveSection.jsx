import "./DriverExecutiveSection.css";

import { ArrowRight, Crown, PackagePlus, ScanLine, Truck } from "lucide-react";

export default function DriverExecutiveSection({ onPickupExisting, onPickupNew, onDeliver, activeTrips = [] }) {
  return (
    <section className="driver-executive" aria-labelledby="driver-executive-title">
      <div className="driver-executive__intro">
        <div className="driver-executive__emblem" aria-hidden="true">
          <Crown size={26} strokeWidth={1.8} />
        </div>
        <div className="driver-executive__intro-copy">
          <h2 id="driver-executive-title">Executive Driver</h2>
          <p>Pickup dan antar kiriman untuk atasan</p>
        </div>
      </div>

      <div className="driver-executive__actions">
        <button type="button" className="driver-executive__action" onClick={onPickupExisting}>
          <span className="driver-executive__action-icon"><ScanLine size={22} aria-hidden="true" /></span>
          <span className="driver-executive__action-content">
            <strong>Ambil Shipment Terdaftar</strong>
            <small>Pickup Existing · Scan atau masukkan kode kiriman yang sudah ada.</small>
          </span>
          <ArrowRight className="driver-executive__action-arrow" size={19} aria-hidden="true" />
        </button>
        <button type="button" className="driver-executive__action" onClick={onPickupNew}>
          <span className="driver-executive__action-icon"><PackagePlus size={22} aria-hidden="true" /></span>
          <span className="driver-executive__action-content">
            <strong>Buat & Ambil Pengiriman Baru</strong>
            <small>Pickup New · Daftarkan kiriman sekaligus lakukan pickup.</small>
          </span>
          <ArrowRight className="driver-executive__action-arrow" size={19} aria-hidden="true" />
        </button>
      </div>

      <div className="driver-executive__trips">
        <div className="driver-executive__trips-heading">
          <strong><Truck size={17} aria-hidden="true" /> Pengiriman Executive yang dicatat di perangkat ini</strong>
          <span>{activeTrips.length} trip</span>
        </div>
        {activeTrips.length ? activeTrips.map((trip) => (
          <div className="driver-executive__trip" key={trip.id}>
            <div>
              <strong>{trip.shipment?.code ?? trip.code}</strong>
              <small>{trip.code} · Tujuan: {trip.destination_location?.name ?? "-"}</small>
            </div>
            <button type="button" onClick={() => onDeliver(trip)}>
              Serahkan Kiriman <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        )) : (
          <p className="driver-executive__empty">Belum ada trip Executive yang tercatat dari pickup pada browser ini.</p>
        )}
      </div>
    </section>
  );
}
