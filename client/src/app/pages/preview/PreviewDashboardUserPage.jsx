import "./PreviewDashboardUserPage.css";

import {
  ArrowRight,
  FileText,
  Inbox,
  ListFilter,
  MapPin,
  MapPinned,
  Package,
  PackageCheck,
  PackagePlus,
  Plus,
  Search,
  Send,
  Truck,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

const previewStatistics = {
  active_outgoing: 3,
  incoming_unfinished: 2,
  completed_total: 18,
  total_created: 24,
};

const incoming = [
  {
    code: "261001-BTL-003",
    sender: "Ghiovanny Rizky Pahlevi",
    location: "PABRIK BANTUL",
    status: "Tiba di Lokasi",
  },
  {
    code: "260930-SBY-001",
    sender: "Rifda Adila Zamrudya",
    location: "OFFICE SURABAYA",
    status: "Siap Pickup",
  },
];

const mine = [
  {
    code: "261001-STL-006",
    recipient: "Eva Zahara Atmanagara",
    date: "01 Okt, 17.11",
    status: "Tiba di Lokasi",
    icon: FileText,
  },
  {
    code: "261001-STL-004",
    recipient: "Nio Dani Anto",
    date: "01 Okt, 16.37",
    status: "Tiba di Lokasi",
    icon: Package,
  },
  {
    code: "260930-STL-016",
    recipient: "Sri Wahyuni",
    date: "30 Sep, 18.46",
    status: "Tiba di Lokasi",
    icon: Package,
  },
  {
    code: "260930-STL-015",
    recipient: "Eka Tresno Wati",
    date: "30 Sep, 18.43",
    status: "Selesai",
    icon: Package,
  },
  {
    code: "260930-STL-014",
    recipient: "Astina Riyana",
    date: "30 Sep, 18.38",
    status: "Tiba di Lokasi",
    icon: Package,
  },
];

const completed = [
  { code: "260930-STL-015", recipient: "Eka Tresno Wati" },
  { code: "260926-STL-002", recipient: "Nadia Nur Rifdah" },
  { code: "260926-STL-001", recipient: "Eva Zahara Atmanagara" },
];

const events = [
  {
    icon: PackageCheck,
    time: "02 Okt, 07.48",
    description: "Shipment dikeluarkan dari box BOX-261001-STL-002",
  },
  {
    icon: MapPin,
    time: "02 Okt, 07.48",
    description: "Driver sampai di lokasi tujuan/transit dengan box BOX-261001-STL-002",
  },
];

function matchesSearch(shipment, query) {
  const searchableText =
    `${shipment.code} ${shipment.sender ?? ""} ${shipment.recipient ?? ""}`.toLowerCase();
  return searchableText.includes(query.trim().toLowerCase());
}

function Status({ children }) {
  return (
    <span
      className={`preview-dashboard__status${children === "Selesai" ? " preview-dashboard__status--done" : ""}`}
    >
      {children}
    </span>
  );
}

function SectionHeading({ icon: Icon, title, id }) {
  return (
    <div className="preview-dashboard__section-heading">
      <div className="preview-dashboard__section-title">
        <span className="preview-dashboard__section-icon">
          <Icon size={21} aria-hidden="true" />
        </span>
        <h2 id={id}>{title}</h2>
      </div>
      <Link to="/preview" className="preview-dashboard__text-link">
        Lihat Semua <ArrowRight size={17} aria-hidden="true" />
      </Link>
    </div>
  );
}

export default function PreviewDashboardUserPage() {
  const [query, setQuery] = useState("");
  const [trackingTab, setTrackingTab] = useState("mine");
  const [completedTab, setCompletedTab] = useState("mine");
  const [selected, setSelected] = useState(null);
  const searchRef = useRef(null);
  const trackingRef = useRef(null);
  const dialogRef = useRef(null);
  const filteredIncoming = incoming.filter((item) => matchesSearch(item, query));
  const filteredMine = mine.filter((item) => matchesSearch(item, query));
  const tracked = trackingTab === "mine" ? mine[0] : incoming[1];

  function openDetails(item) {
    setSelected(item);
    dialogRef.current?.showModal();
  }

  function goToTracking() {
    trackingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    trackingRef.current?.focus({ preventScroll: true });
  }

  return (
    <div className="preview-dashboard">
      <PageHeader
        title="Dashboard"
        description="Ringkasan pengiriman dan aktivitas terbaru Anda."
        action={
          <button className="preview-dashboard__track-button" type="button" onClick={goToTracking}>
            <MapPinned size={17} aria-hidden="true" />
            <span>Lacak pengiriman</span>
          </button>
        }
      />

      <section className="preview-dashboard__stats" aria-label="Ringkasan pengiriman">
        <div className="preview-dashboard__stat preview-dashboard__stat--active">
          <div className="preview-dashboard__stat-copy">
            <span>Pengiriman Saya Aktif</span>
            <strong>{previewStatistics.active_outgoing}</strong>
          </div>
          <Truck className="preview-dashboard__stat-icon" aria-hidden="true" />
        </div>
        <div className="preview-dashboard__stat preview-dashboard__stat--incoming">
          <div className="preview-dashboard__stat-copy">
            <span>Kiriman Masuk Aktif</span>
            <strong>{previewStatistics.incoming_unfinished}</strong>
          </div>
          <Inbox className="preview-dashboard__stat-icon" aria-hidden="true" />
        </div>
        <div className="preview-dashboard__stat preview-dashboard__stat--complete">
          <div className="preview-dashboard__stat-copy">
            <span>Kiriman Selesai</span>
            <strong>{previewStatistics.completed_total}</strong>
          </div>
          <PackageCheck className="preview-dashboard__stat-icon" aria-hidden="true" />
        </div>
        <div className="preview-dashboard__stat preview-dashboard__stat--total">
          <div className="preview-dashboard__stat-copy">
            <span>Total Pengiriman Dibuat</span>
            <strong>{previewStatistics.total_created}</strong>
          </div>
          <PackagePlus className="preview-dashboard__stat-icon" aria-hidden="true" />
        </div>
      </section>

      <div className="preview-dashboard__filters" role="search">
        <label className="preview-dashboard__search">
          <Search size={20} aria-hidden="true" />
          <span className="visually-hidden">Cari kode atau nama penerima</span>
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari kode atau nama penerima"
          />
        </label>
        <Link className="preview-dashboard__create-button" to="/preview">
          <PackagePlus size={20} aria-hidden="true" /> Buat Pengiriman
        </Link>
      </div>

      <div className="preview-dashboard__columns">
        <div className="preview-dashboard__left-column">
          <section
            className="preview-dashboard__panel preview-dashboard__incoming"
            aria-labelledby="incoming-title"
          >
            <SectionHeading icon={PackageCheck} title="Kiriman Datang" id="incoming-title" />
            {filteredIncoming.length ? (
              <div className="preview-dashboard__incoming-list">
                {filteredIncoming.map((item) => (
                  <article className="preview-dashboard__incoming-card" key={item.code}>
                    <div className="preview-dashboard__incoming-top">
                      <span className="preview-dashboard__incoming-symbol">
                        <Package size={29} aria-hidden="true" />
                      </span>
                      <div>
                        <span>Kode shipment</span>
                        <strong>{item.code}</strong>
                      </div>
                    </div>
                    <div className="preview-dashboard__incoming-body">
                      <div>
                        <span>Dari:</span>
                        <strong>{item.sender}</strong>
                        <small>{item.location}</small>
                      </div>
                      <button type="button" onClick={() => openDetails(item)}>
                        Lihat Detail
                      </button>
                    </div>
                    <div className="preview-dashboard__incoming-footer">
                      <Truck size={17} aria-hidden="true" /> {item.status}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="preview-dashboard__empty">Tidak ada kiriman datang yang cocok.</p>
            )}
          </section>

          <section
            className="preview-dashboard__panel preview-dashboard__mine"
            aria-labelledby="mine-title"
          >
            <SectionHeading icon={Send} title="Kiriman Saya" id="mine-title" />
            <div className="preview-dashboard__shipment-list">
              {filteredMine.length ? (
                filteredMine.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      className="preview-dashboard__shipment-row"
                      type="button"
                      key={item.code}
                      onClick={() => openDetails(item)}
                    >
                      <span className="preview-dashboard__row-icon">
                        <Icon size={29} aria-hidden="true" />
                      </span>
                      <span className="preview-dashboard__row-details">
                        <strong>{item.code}</strong>
                        <span>
                          <b>Dari</b> Anisa Lisna Yusniyanti
                        </span>
                        <span>
                          <b>Ke</b> {item.recipient}
                        </span>
                      </span>
                      <span className="preview-dashboard__row-meta">
                        <small>{item.date}</small>
                        <Status>{item.status}</Status>
                      </span>
                      <ArrowRight
                        className="preview-dashboard__row-arrow"
                        size={19}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })
              ) : (
                <p className="preview-dashboard__empty">Tidak ada kiriman Anda yang cocok.</p>
              )}
            </div>
          </section>
        </div>

        <div className="preview-dashboard__right-column">
          <section
            ref={trackingRef}
            tabIndex={-1}
            className="preview-dashboard__panel preview-dashboard__tracking"
            aria-labelledby="tracking-title"
          >
            <h2 id="tracking-title">Tracking Shipment</h2>
            <div className="preview-dashboard__segmented" role="group" aria-label="Jenis tracking">
              <button
                type="button"
                aria-pressed={trackingTab === "mine"}
                onClick={() => setTrackingTab("mine")}
              >
                <Send size={15} aria-hidden="true" /> Kiriman Saya <span>6</span>
              </button>
              <button
                type="button"
                aria-pressed={trackingTab === "incoming"}
                onClick={() => setTrackingTab("incoming")}
              >
                <Package size={15} aria-hidden="true" /> Kiriman Masuk <span>3</span>
              </button>
            </div>
            <div className="preview-dashboard__tracking-content">
              <div className="preview-dashboard__tracking-package">
                <span className="preview-dashboard__row-icon">
                  {trackingTab === "mine" ? (
                    <FileText size={29} aria-hidden="true" />
                  ) : (
                    <Package size={29} aria-hidden="true" />
                  )}
                </span>
                <div>
                  <small>Kode paket</small>
                  <strong>{tracked.code}</strong>
                  <span>{trackingTab === "mine" ? "surat nomor rekening" : "OFFICE SURABAYA"}</span>
                </div>
                <span className="preview-dashboard__tracking-count">
                  <ListFilter size={19} aria-hidden="true" />
                  <b>6</b>
                </span>
              </div>
              <dl className="preview-dashboard__tracking-people">
                <div>
                  <dt>Dari</dt>
                  <dd>{trackingTab === "mine" ? "Anisa Lisna Yusniyanti" : tracked.sender}</dd>
                </div>
                <div>
                  <dt>Kepada</dt>
                  <dd>
                    {trackingTab === "mine" ? "Eva Zahara Atmanagara" : "Anisa Lisna Yusniyanti"}
                  </dd>
                </div>
              </dl>
              <div className="preview-dashboard__tracking-status">
                <strong>Status kiriman</strong>
                <Status>{trackingTab === "mine" ? "Tiba di Lokasi" : "Siap Pickup"}</Status>
              </div>
              {trackingTab === "mine" ? (
                <ol className="preview-dashboard__timeline">
                  {events.map((event) => {
                    const Icon = event.icon;
                    return (
                      <li key={event.description}>
                        <span className="preview-dashboard__timeline-icon">
                          <Icon size={16} aria-hidden="true" />
                        </span>
                        <div>
                          <div className="preview-dashboard__timeline-heading">
                            <strong>{event.time}</strong>
                            <span>Tiba di Lokasi</span>
                          </div>
                          <p>{event.description}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="preview-dashboard__tracking-note">
                  Kiriman sedang disiapkan untuk pickup di Office Surabaya.
                </p>
              )}
              <button
                className="preview-dashboard__text-link preview-dashboard__detail-link"
                type="button"
                onClick={() => openDetails(tracked)}
              >
                Lihat detail <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          </section>

          <section
            className="preview-dashboard__panel preview-dashboard__completed"
            aria-labelledby="completed-title"
          >
            <h2 id="completed-title">Daftar Paket Selesai Terbaru</h2>
            <div className="preview-dashboard__tabs" role="group" aria-label="Jenis paket selesai">
              <button
                type="button"
                aria-pressed={completedTab === "mine"}
                onClick={() => setCompletedTab("mine")}
              >
                Kiriman Saya
              </button>
              <button
                type="button"
                aria-pressed={completedTab === "incoming"}
                onClick={() => setCompletedTab("incoming")}
              >
                Kiriman Datang
              </button>
            </div>
            <div className="preview-dashboard__completed-list">
              {completedTab === "mine" ? (
                completed.map((item) => (
                  <button
                    className="preview-dashboard__completed-row"
                    type="button"
                    key={item.code}
                    onClick={() => openDetails(item)}
                  >
                    <span className="preview-dashboard__row-icon">
                      <Package size={27} aria-hidden="true" />
                    </span>
                    <span>
                      <strong>{item.code}</strong>
                      <small>Kepada: {item.recipient}</small>
                    </span>
                    <ArrowRight size={19} aria-hidden="true" />
                  </button>
                ))
              ) : (
                <p className="preview-dashboard__empty">
                  Belum ada contoh kiriman datang yang selesai.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>

      <Link className="preview-dashboard__mobile-create" to="/preview" aria-label="Buat Pengiriman">
        <Plus size={25} aria-hidden="true" />
      </Link>

      <dialog
        ref={dialogRef}
        className="preview-dashboard__dialog"
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="preview-dashboard__dialog-content">
            <div className="preview-dashboard__dialog-header">
              <h2>Detail kiriman</h2>
              <button
                type="button"
                aria-label="Tutup detail"
                onClick={() => dialogRef.current?.close()}
              >
                <X size={22} aria-hidden="true" />
              </button>
            </div>
            <p className="preview-dashboard__dialog-code">{selected.code}</p>
            <dl>
              <div>
                <dt>Dari</dt>
                <dd>{selected.sender ?? "Anisa Lisna Yusniyanti"}</dd>
              </div>
              {selected.recipient && (
                <div>
                  <dt>Kepada</dt>
                  <dd>{selected.recipient}</dd>
                </div>
              )}
              <div>
                <dt>Status</dt>
                <dd>{selected.status ?? "Selesai"}</dd>
              </div>
            </dl>
            <button
              className="preview-dashboard__dialog-close"
              type="button"
              onClick={() => dialogRef.current?.close()}
            >
              Tutup
            </button>
          </div>
        )}
      </dialog>
    </div>
  );
}
