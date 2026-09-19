import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Box,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Image as ImageIcon,
  LockKeyhole,
  MapPin,
  PackageOpen,
  PackageSearch,
  Route,
  Search,
  Truck,
  UserRound,
  X,
} from "lucide-react";

import ModalShell from "@/components/shared/ModalShell";

import styles from "./PublicTrackingPage.module.css";

const PREVIEW = {
  shipment: {
    code: "SPID-260919-001",
    name: "Dokumen Invoice +2 item lainnya",
    recipient: "Edo Santoso Akundummy",
    status: "Dalam perjalanan",
    origin: { code: "STL", name: "Pabrik Sentul" },
    destination: { code: "GW", name: "Grand Wijaya" },
    updatedAt: "19 Sep 2026, 11.30 WIB",
  },
  items: [
    { name: "Dokumen Invoice", quantity: 1 },
    { name: "Surat Jalan", quantity: 2 },
    { name: "Dokumen Pendukung", quantity: 1 },
  ],
  boxes: [
    {
      code: "BOX-260919-STL-001",
      name: "Box Sentul 001",
      status: "Selesai",
      statusKey: "completed",
      statusLabel: "Diselesaikan",
      statusAt: "19 Sep 2026, 10.20 WIB",
    },
    {
      code: "BOX-260919-GW-003",
      name: "Box Transit GW 003",
      status: "Sedang dibawa",
      statusKey: "picked_up",
      statusLabel: "Di-pickup",
      statusAt: "19 Sep 2026, 11.00 WIB",
    },
  ],
  trips: [
    {
      code: "TRIP-260919-001",
      status: "Selesai",
      statusKey: "completed",
      driver: "Admin SPID Akundummy",
      driverLocation: "STL",
      route: "STL → GW",
      statusAt: "19 Sep 2026, 10.25 WIB",
    },
    {
      code: "TRIP-260919-004",
      status: "Dalam perjalanan",
      statusKey: "in_transit",
      driver: "Edo Santoso Akundummy",
      driverLocation: "GW",
      route: "GW → BTL",
      statusAt: "19 Sep 2026, 11.05 WIB",
    },
  ],
  timeline: [
    {
      title: "Shipment dibuat",
      description: "Pengiriman berhasil didaftarkan di Pabrik Sentul.",
      location: "Pabrik Sentul (STL)",
      time: "19 Sep 2026, 08.00 WIB",
      status: "Selesai",
      icon: PackageOpen,
    },
    {
      title: "Dimasukkan ke box",
      description: "Shipment dimasukkan ke BOX-260919-STL-001.",
      location: "Pabrik Sentul (STL)",
      time: "19 Sep 2026, 08.30 WIB",
      status: "Selesai",
      icon: Box,
    },
    {
      title: "Box dikunci",
      description: "Box siap dijemput oleh driver yang ditugaskan.",
      location: "Pabrik Sentul (STL)",
      time: "19 Sep 2026, 09.10 WIB",
      status: "Selesai",
      icon: LockKeyhole,
    },
    {
      title: "Berangkat menuju lokasi berikutnya",
      description: "Shipment sedang dibawa dari Grand Wijaya menuju Pabrik Bantul.",
      location: "Grand Wijaya (GW)",
      time: "19 Sep 2026, 11.05 WIB",
      status: "Aktif",
      icon: Truck,
      active: true,
    },
  ],
};

function ShipmentMeta({ icon: Icon, label, value, code }) {
  return (
    <div className={styles.shipmentMeta}>
      <span className={styles.shipmentMetaIcon}><Icon size={16} /></span>
      <span>
        <small>{label}</small>
        <strong>{value}</strong>
        {code && <em>{code}</em>}
      </span>
    </div>
  );
}

function HistoryStatus({ statusKey, children }) {
  return (
    <span className={`${styles.historyStatus} ${styles[`historyStatus_${statusKey}`] || ""}`}>
      {children}
    </span>
  );
}

export default function PublicTrackingPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCode = searchParams.get("code")?.trim().toUpperCase() || PREVIEW.shipment.code;
  const [trackingCode, setTrackingCode] = useState(initialCode);
  const [displayedCode, setDisplayedCode] = useState(initialCode);

  function handleSearch(event) {
    event.preventDefault();
    const cleanCode = trackingCode.trim().toUpperCase();
    if (cleanCode) {
      setDisplayedCode(cleanCode);
      setSearchParams({ code: cleanCode }, { replace: true });
    }
  }

  return (
    <main className={styles.blankPage}>
      <ModalShell maxWidth={960} maxHeight="94vh" onClose={() => navigate("/login")}>
        <div className={styles.modal}>
          <header className={styles.modalHeader}>
            <div className={styles.modalTitle}>
              <span><PackageSearch size={21} /></span>
              <div>
                <p>PELACAKAN PUBLIK</p>
                <h1>Tracking Pengiriman</h1>
              </div>
            </div>
            <button type="button" onClick={() => navigate("/login")} aria-label="Tutup tracking">
              <X size={19} />
            </button>
          </header>

          <div className={styles.modalBody}>
            <form className={styles.searchForm} onSubmit={handleSearch}>
              <label htmlFor="public-tracking-code">
                <Search size={18} />
                <input
                  id="public-tracking-code"
                  value={trackingCode}
                  onChange={(event) => setTrackingCode(event.target.value.toUpperCase())}
                  placeholder="Masukkan kode pengiriman"
                  autoComplete="off"
                />
              </label>
              <button type="submit">Lacak Pengiriman</button>
            </form>

            <section className={styles.shipmentHero}>
              <div className={styles.shipmentHeroTop}>
                <div>
                  <span className={styles.shipmentCode}>{displayedCode}</span>
                  <h2>{PREVIEW.shipment.name}</h2>
                  <p>Terakhir diperbarui {PREVIEW.shipment.updatedAt}</p>
                </div>
                <span className={styles.currentStatus}><Truck size={14} /> {PREVIEW.shipment.status}</span>
              </div>

              <div className={styles.shipmentMetaGrid}>
                <ShipmentMeta icon={UserRound} label="PENERIMA" value={PREVIEW.shipment.recipient} />
                <ShipmentMeta
                  icon={MapPin}
                  label="ASAL PENGIRIMAN"
                  value={PREVIEW.shipment.origin.name}
                  code={PREVIEW.shipment.origin.code}
                />
                <ShipmentMeta
                  icon={Route}
                  label="TUJUAN PENGIRIMAN"
                  value={PREVIEW.shipment.destination.name}
                  code={PREVIEW.shipment.destination.code}
                />
              </div>
            </section>

            <div className={styles.supportGrid}>
              <section className={styles.supportCard}>
                <div className={styles.sectionHeading}>
                  <span><ImageIcon size={17} /></span>
                  <div>
                    <h3>Bukti delivery</h3>
                    <p>Bukti terakhir yang diunggah</p>
                  </div>
                </div>
                <button type="button" className={styles.proofPreview}>
                  <span><ImageIcon size={27} /></span>
                  <strong>Lihat bukti pengiriman</strong>
                  <small>19 Sep 2026, 14.30 WIB</small>
                </button>
              </section>

              <section className={styles.supportCard}>
                <div className={styles.sectionHeading}>
                  <span><PackageOpen size={17} /></span>
                  <div>
                    <h3>Daftar item</h3>
                    <p>{PREVIEW.items.length} jenis item dalam pengiriman</p>
                  </div>
                </div>
                <div className={styles.itemList}>
                  {PREVIEW.items.map((item, index) => (
                    <div key={item.name}>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <strong>{item.name}</strong>
                      <small>{item.quantity} item</small>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <details className={styles.detailAccordion} open>
              <summary>
                <span>
                  <Box size={18} />
                  <span>
                    <strong>Detail shipment</strong>
                    <small>Riwayat box dan perjalanan driver</small>
                  </span>
                </span>
                <ChevronDown className={styles.accordionChevron} size={19} />
              </summary>

              <div className={styles.accordionContent}>
                <section>
                  <div className={styles.subsectionHeading}>
                    <h4>Riwayat box</h4>
                    <span>{PREVIEW.boxes.length} box</span>
                  </div>
                  <div className={styles.historyGrid}>
                    {PREVIEW.boxes.map((box) => (
                      <article key={box.code} className={styles.historyCard}>
                        <div>
                          <span className={styles.historyIcon}><Box size={18} /></span>
                          <HistoryStatus statusKey={box.statusKey}>{box.status}</HistoryStatus>
                        </div>
                        <strong>{box.name}</strong>
                        <small>{box.code}</small>
                        <footer>
                          <Clock3 size={13} />
                          <span>{box.statusLabel} {box.statusAt}</span>
                        </footer>
                      </article>
                    ))}
                  </div>
                </section>

                <section>
                  <div className={styles.subsectionHeading}>
                    <h4>Trip driver</h4>
                    <span>{PREVIEW.trips.length} trip</span>
                  </div>
                  <div className={styles.tripList}>
                    {PREVIEW.trips.map((trip) => (
                      <article key={trip.code}>
                        <span className={styles.tripIcon}><Truck size={18} /></span>
                        <div className={styles.tripIdentity}>
                          <strong>{trip.code}</strong>
                          <small>{trip.route}</small>
                        </div>
                        <div className={styles.tripDriver}>
                          <small>DRIVER {trip.driverLocation}</small>
                          <strong title={trip.driver}>{trip.driver}</strong>
                        </div>
                        <div className={styles.tripState}>
                          <HistoryStatus statusKey={trip.statusKey}>{trip.status}</HistoryStatus>
                          <small>{trip.statusAt}</small>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            </details>

            <section className={styles.trackingSection}>
              <div className={styles.trackingHeading}>
                <div>
                  <span><Route size={18} /></span>
                  <div>
                    <h3>Tracking utama</h3>
                    <p>Perjalanan shipment dari awal sampai status terakhir.</p>
                  </div>
                </div>
                <span>{PREVIEW.timeline.length} aktivitas</span>
              </div>

              <div className={styles.timeline}>
                {PREVIEW.timeline.map((event, index) => {
                  const EventIcon = event.icon;
                  return (
                    <article key={`${event.title}-${event.time}`} className={event.active ? styles.timelineActive : ""}>
                      <div className={styles.timelineRail}>
                        <span><EventIcon size={16} /></span>
                        {index < PREVIEW.timeline.length - 1 && <i />}
                      </div>
                      <div className={styles.timelineContent}>
                        <div>
                          <strong>{event.title}</strong>
                          <span>{event.status}</span>
                        </div>
                        <p>{event.description}</p>
                        <small><MapPin size={12} /> {event.location} · {event.time}</small>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>

          <footer className={styles.modalFooter}>
            <span><CheckCircle2 size={15} /> Data tracking diperbarui otomatis.</span>
            <button type="button" onClick={() => navigate("/login")}>Tutup</button>
          </footer>
        </div>
      </ModalShell>
    </main>
  );
}
