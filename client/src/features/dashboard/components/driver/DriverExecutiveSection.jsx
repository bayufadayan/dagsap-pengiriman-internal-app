import "./DriverExecutiveSection.css";

import { PackagePlus, ScanLine, Truck } from "lucide-react";

export default function DriverExecutiveSection({ onPickupExisting, onPickupNew, onDeliver, activeTrips = [] }) {
  return (
    <section className="driver-executive" aria-labelledby="driver-executive-title">
      <div className="driver-executive__intro">
        <div className="driver-executive__emblem" aria-hidden="true">
          <Truck size={22} strokeWidth={1.9} />
        </div>
        <div className="driver-executive__intro-copy">
          <h2 id="driver-executive-title">Pengiriman Executive</h2>
          <p>Pickup dan serahkan kiriman khusus untuk pimpinan.</p>
        </div>
        <span className="driver-executive__trip-count">
          {activeTrips.length} trip aktif
        </span>
      </div>

      <div className="driver-executive__actions">
        <button type="button" className="driver-executive__action" onClick={onPickupExisting}>
          <span className="driver-executive__action-icon"><ScanLine size={22} aria-hidden="true" /></span>
          <span className="driver-executive__action-content">
            <strong>Pickup shipment terdaftar</strong>
            <small>Pilih jika kode shipment sudah dibuat sebelumnya.</small>
          </span>
        </button>
        <button type="button" className="driver-executive__action" onClick={onPickupNew}>
          <span className="driver-executive__action-icon"><PackagePlus size={22} aria-hidden="true" /></span>
          <span className="driver-executive__action-content">
            <strong>Buat dan pickup kiriman baru</strong>
            <small>Pilih jika shipment belum pernah didaftarkan.</small>
          </span>
        </button>
      </div>

      <div className="driver-executive__trips">
        <div className="driver-executive__trips-heading">
          <div>
            <strong>Trip yang sedang berjalan</strong>
            <small>Menampilkan pickup Executive yang dibuat di perangkat ini.</small>
          </div>
        </div>
        {activeTrips.length ? activeTrips.map((trip) => (
          <div className="driver-executive__trip" key={trip.id}>
            <div>
              <strong>{trip.shipment?.code ?? trip.code}</strong>
              <small>{trip.code} · Tujuan: {trip.destination_location?.name ?? "-"}</small>
            </div>
            <button type="button" onClick={() => onDeliver(trip)}>
              Serahkan kiriman
            </button>
          </div>
        )) : (
          <p className="driver-executive__empty">Belum ada trip Executive aktif di browser ini.</p>
        )}
      </div>
    </section>
  );
}
