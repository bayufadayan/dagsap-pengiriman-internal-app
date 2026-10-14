import "./DriverExecutiveSection.css";

import { ArrowRight, Crown, PackagePlus, ScanLine, Truck } from "lucide-react";

export default function DriverExecutiveSection({ onPickupExisting, onPickupNew, onDeliver }) {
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

      <div className="driver-executive__footer">
        <span><Truck size={17} aria-hidden="true" /> Sudah membawa kiriman Executive?</span>
        <button type="button" onClick={onDeliver}>
          Serahkan Kiriman <ArrowRight size={15} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
