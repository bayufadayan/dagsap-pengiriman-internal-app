import "./PreviewShipmentDetailPage.css";

import {
  Camera,
  CircleCheck,
  CircleX,
  Copy,
  Download,
  Eye,
  Printer,
  QrCode,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useRef, useState } from "react";
import { Modal } from "react-bootstrap";

const shipmentCode = "260903-STL-003";

function createQrSvg(code) {
  const { modules } = QRCode.create(code, { errorCorrectionLevel: "M" });
  const margin = 4;
  const size = modules.size + margin * 2;
  const cells = [];

  for (let row = 0; row < modules.size; row += 1) {
    for (let column = 0; column < modules.size; column += 1) {
      if (modules.get(row, column)) {
        cells.push(`M${column + margin} ${row + margin}h1v1h-1z`);
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="400" height="400" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${size}v${size}H0z"/><path fill="#111" d="${cells.join("")}"/></svg>`;
}

const qrSvg = createQrSvg(shipmentCode);
const qrDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrSvg)}`;
const sampleInvoiceSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="480" viewBox="0 0 360 480">
  <rect x="1" y="1" width="358" height="478" rx="4" fill="#fff" stroke="#d5e0e9" stroke-width="2"/>
  <path d="M28 34h304" stroke="#2d6d9f" stroke-width="7"/>
  <text x="28" y="76" fill="#17324f" font-family="Arial,sans-serif" font-size="22" font-weight="700">INVOICE</text>
  <path d="M28 98h188M28 116h124M28 156h304M28 181h278M28 201h304M28 221h246M28 269h304M28 289h292M28 309h304M28 329h252M28 393h304" stroke="#d5e0e9" stroke-width="5" stroke-linecap="round"/>
  <text x="180" y="372" text-anchor="middle" fill="#c3d0da" font-family="Arial,sans-serif" font-size="28" font-weight="700" letter-spacing="4">CONTOH</text>
</svg>`;
const sampleInvoiceUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sampleInvoiceSvg)}`;

const shortDocumentList = [
  { id: "invoice", name: "Dokumen invoice", note: "Gambar contoh, bukan lampiran asli" },
  { id: "surat-jalan", name: "Surat jalan", note: "Gambar contoh, bukan lampiran asli" },
  { id: "purchase-order", name: "Purchase order", note: "Gambar contoh, bukan lampiran asli" },
];

const longDocumentList = Array.from({ length: 11 }, (_, index) => ({
  id: `lampiran-${String(index + 1).padStart(2, "0")}`,
  name: `Dokumen lampiran ${String(index + 1).padStart(2, "0")}`,
  note: "Gambar contoh",
}));

const documentListLimit = 10;

const highlightStates = [
  // {
  //   key: "pending",
  //   status: "Menunggu pengiriman",
  //   title: "Pengiriman belum dimulai",
  //   description: "Kiriman tercatat dan menunggu proses selanjutnya.",
  //   location: "Pabrik Sentul",
  // },
  {
    key: "in-progress",
    status: "Dalam perjalanan",
    title: "Sedang menuju Grand Wijaya",
    description: "Menunggu driver tiba di Grand Wijaya.",
    location: "Pabrik Bantul",
  },
  // {
  //   key: "complete",
  //   status: "Selesai",
  //   title: "Sudah diterima di Grand Wijaya",
  //   description: "Barang telah diterima di lokasi tujuan.",
  //   location: "Grand Wijaya",
  // },
  // {
  //   key: "cancelled",
  //   status: "Dibatalkan",
  //   title: "Pengiriman dibatalkan",
  //   description: "Pengiriman dihentikan sebelum sampai di tujuan.",
  //   location: "Pabrik Bantul",
  // },
];

const trackingEvents = [
  {
    type: "driver_activity",
    title: "Berangkat dari Pabrik Bantul",
    description: "Kiriman melanjutkan perjalanan menuju Grand Wijaya.",
    actor: "Driver Sentul: Renggas Dengklok",
    dateTime: "2026-03-24T09:20:00+07:00",
    time: "24 Mar 2026, 09.20 WIB",
  },
  {
    type: "at_location",
    title: "Tiba di Pabrik Bantul",
    description: "Kiriman tercatat di lokasi transit.",
    dateTime: "2026-03-24T08:45:00+07:00",
    time: "24 Mar 2026, 08.45 WIB",
  },
  {
    type: "driver_activity",
    title: "Berangkat dari Pabrik Sentul",
    description: "Kiriman mulai dikirim dari lokasi asal.",
    actor: "Driver Sentul: Renggas Dengklok",
    dateTime: "2026-03-24T07:00:00+07:00",
    time: "24 Mar 2026, 07.00 WIB",
  },
  {
    type: "driver_activity",
    title: "Pengiriman dibuat",
    description: "Permintaan pengiriman tercatat.",
    actor: "Driver Sentul: Renggas Dengklok",
    dateTime: "2026-03-23T19:30:00+07:00",
    time: "23 Mar 2026, 19.30 WIB",
  },
];

const routeExamples = [
  // {
  //   key: "toward-destination",
  //   stops: [
  //     { label: "Lokasi terakhir", place: "Pabrik Sentul", status: "passed", line: "moving", lastKnown: true },
  //     { label: "Tujuan akhir", place: "Grand Wijaya", status: "upcoming" },
  //   ],
  // },
  // {
  //   key: "through-transit",
  //   stops: [
  //     { label: "Asal", place: "Pabrik Sentul", status: "passed", line: "solid" },
  //     { label: "Lokasi terakhir", place: "Pabrik Bantul", status: "current", line: "moving", lastKnown: true },
  //     { label: "Tujuan akhir", place: "Grand Wijaya", status: "upcoming" },
  //   ],
  // },
  // {
  //   key: "suggested-next",
  //   stops: [
  //     { label: "Asal", place: "Pabrik Sentul", status: "passed", line: "solid" },
  //     { label: "Transit 1", place: "Pabrik Bantul", status: "passed", line: "solid" },
  //     { label: "Lokasi terakhir", place: "Pabrik Subang", status: "current", line: "suggested", lastKnown: true },
  //     { label: "Tujuan akhir", place: "Grand Wijaya", status: "upcoming" },
  //   ],
  // },
  {
    key: "toward-next-transit",
    stops: [
      { label: "Asal", place: "Pabrik Sentul", status: "passed", line: "solid" },
      {
        label: "Lokasi terakhir",
        place: "Pabrik Bantul",
        status: "current",
        line: "moving",
        lastKnown: true,
      },
      { label: "Transit selanjutnya", place: "Pabrik Subang", status: "next", line: "suggested" },
      { label: "Tujuan akhir", place: "Grand Wijaya", status: "upcoming" },
    ],
  },
  // {
  //   key: "five-stops",
  //   stops: [
  //     { label: "Asal", place: "Pabrik Sentul", status: "passed", line: "solid" },
  //     { label: "Transit 1", place: "Pabrik Bantul", status: "passed", line: "solid" },
  //     { label: "Transit 2", place: "Pabrik Subang", status: "passed", line: "solid" },
  //     { label: "Lokasi terakhir", place: "Pabrik Bekasi", status: "current", line: "moving", lastKnown: true },
  //     { label: "Tujuan akhir", place: "Grand Wijaya", status: "upcoming" },
  //   ],
  // },
];

function RouteMotion() {
  const chevrons = [0, 12, 24, 36];

  return (
    <span className="preview-page__route-motion" aria-hidden="true">
      <svg
        className="preview-page__route-motion-horizontal"
        viewBox="0 0 48 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        {chevrons.map((offset) => (
          <path key={offset} d={`M${offset + 4} 1.5l4 2.5-4 2.5`} />
        ))}
      </svg>
      <svg
        className="preview-page__route-motion-vertical"
        viewBox="0 0 8 48"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        {chevrons.map((offset) => (
          <path key={offset} d={`M1.5 ${offset + 4}l2.5 4 2.5-4`} />
        ))}
      </svg>
    </span>
  );
}

function ShipmentDocuments({ documents, headingId, expanded = false, onToggle, onOpen }) {
  const isCompact = documents.length > 6;
  const visibleDocuments =
    isCompact && !expanded ? documents.slice(0, documentListLimit) : documents;
  const hasHiddenDocuments = documents.length > documentListLimit;

  return (
    <section
      className={`preview-page__items${isCompact ? " preview-page__items--compact" : ""}`}
      aria-labelledby={headingId}
    >
      <div className="preview-page__items-heading">
        <h2 id={headingId}>Isi pengiriman</h2>
        <span>{documents.length} dokumen</span>
      </div>
      <ul
        id={`${headingId}-list`}
        className={`preview-page__items-list${isCompact ? " preview-page__items-list--compact" : ""}`}
      >
        {visibleDocuments.map((document) => (
          <li
            key={document.id}
            className={`preview-page__item${isCompact ? " preview-page__item--compact" : ""}`}
          >
            <div
              className={`preview-page__item-thumbnail${isCompact ? " preview-page__item-thumbnail--compact" : ""}`}
            >
              <img src={sampleInvoiceUrl} alt={`Contoh tampilan ${document.name.toLowerCase()}`} />
            </div>
            <div className="preview-page__item-content">
              <h3 className="preview-page__item-name">{document.name}</h3>
              <p className="preview-page__item-note">{document.note}</p>
              <div className="preview-page__item-actions">
                <button
                  className="preview-page__item-view"
                  type="button"
                  onClick={() => onOpen(document)}
                >
                  <Eye size={14} aria-hidden="true" />
                  Lihat
                </button>
                <a
                  className="preview-page__item-download"
                  href={sampleInvoiceUrl}
                  download={`contoh-${document.id}.svg`}
                >
                  <Download size={14} aria-hidden="true" />
                  Download
                </a>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {hasHiddenDocuments && (
        <button
          className="preview-page__items-more"
          type="button"
          aria-expanded={expanded}
          aria-controls={`${headingId}-list`}
          onClick={onToggle}
        >
          {expanded
            ? "Tampilkan lebih sedikit"
            : `Tampilkan lebih banyak (${documents.length - documentListLimit})`}
        </button>
      )}
    </section>
  );
}

export default function PreviewShipmentDetailPage() {
  const [headerCopyStatus, setHeaderCopyStatus] = useState("idle");
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isShipmentCancelled, setIsShipmentCancelled] = useState(false);
  const [isDocumentOpen, setIsDocumentOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(shortDocumentList[0]);
  const [isLongDocumentListExpanded, setIsLongDocumentListExpanded] = useState(false);
  const [documentZoom, setDocumentZoom] = useState(1);
  const [expandedHighlightSections, setExpandedHighlightSections] = useState({});
  const headerCopyResetTimeout = useRef(null);

  useEffect(
    () => () => {
      window.clearTimeout(headerCopyResetTimeout.current);
    },
    [],
  );

  async function handleCopyHeaderCode() {
    try {
      await navigator.clipboard.writeText(shipmentCode);
      window.clearTimeout(headerCopyResetTimeout.current);
      setHeaderCopyStatus("copied");
      headerCopyResetTimeout.current = window.setTimeout(() => {
        setHeaderCopyStatus("idle");
      }, 1500);
    } catch {
      window.clearTimeout(headerCopyResetTimeout.current);
      setHeaderCopyStatus("error");
    }
  }

  function handlePreviewQr() {
    const previewUrl = URL.createObjectURL(new Blob([qrSvg], { type: "image/svg+xml" }));
    const previewWindow = window.open(previewUrl, "_blank");
    if (previewWindow) {
      previewWindow.opener = null;
      window.setTimeout(() => URL.revokeObjectURL(previewUrl), 60000);
    } else {
      URL.revokeObjectURL(previewUrl);
    }
  }

  function toggleHighlightSection(sectionId) {
    setExpandedHighlightSections((current) => ({
      ...current,
      [sectionId]: !current[sectionId],
    }));
  }

  function openDocument(document) {
    setSelectedDocument(document);
    setDocumentZoom(1);
    setIsDocumentOpen(true);
  }

  function handleCancelShipment() {
    setIsShipmentCancelled(true);
    setIsCancelOpen(false);
  }

  return (
    <div className="preview-page">
      <header className="preview-page__header">
        <div className="preview-page__header-text">
          <p className="preview-page__breadcrumb">
            <span>Pengiriman Saya</span>
            <span className="preview-page__breadcrumb-current" aria-current="page">
              <span className="preview-page__breadcrumb-separator" aria-hidden="true">
                /
              </span>
              2609-hduu5k3k2j32n
            </span>
          </p>
          <div className="preview-page__title-row">
            <h1 className="preview-page__title">{shipmentCode}</h1>
            <div className="preview-page__header-copy-container">
              <button
                className={`preview-page__header-copy${headerCopyStatus === "copied" ? " preview-page__header-copy--copied" : headerCopyStatus === "error" ? " preview-page__header-copy--error" : ""}`}
                type="button"
                onClick={handleCopyHeaderCode}
                aria-label={
                  headerCopyStatus === "copied"
                    ? "Salin kode lagi"
                    : headerCopyStatus === "error"
                      ? "Gagal menyalin kode. Coba lagi."
                      : "Salin kode pengiriman"
                }
                title="Salin kode pengiriman"
              >
                {headerCopyStatus === "copied" ? (
                  <CircleCheck size={18} aria-hidden="true" />
                ) : (
                  <Copy size={18} aria-hidden="true" />
                )}
              </button>
              <span
                className={`preview-page__header-copy-feedback${headerCopyStatus === "error" ? " preview-page__header-copy-feedback--error" : ""}`}
                role="status"
              >
                {headerCopyStatus === "copied" && "Berhasil di salin ke clipboard"}
                {headerCopyStatus === "error" && "Gagal menyalin kode. Coba lagi."}
              </span>
            </div>
          </div>
          <p className="preview-page__description">
            Dibuat pada{" "}
            <time dateTime="2026-03-23T19:30:00+07:00">Senin, 23 Maret 2026 pukul 19.30 WIB</time>
          </p>
        </div>
      </header>

      <div className="preview-page__highlights">
        {highlightStates.map((state) => (
          <section
            key={state.key}
            className={`preview-page__highlight preview-page__highlight--${state.key}`}
            aria-labelledby={`preview-highlight-${state.key}`}
            data-details-expanded={Boolean(expandedHighlightSections[`${state.key}-details`])}
            data-summary-expanded={Boolean(expandedHighlightSections[`${state.key}-summary`])}
          >
            <div className="preview-page__highlight-main">
              <p className="preview-page__highlight-status">{state.status}</p>
              <h2 id={`preview-highlight-${state.key}`} className="preview-page__highlight-title">
                {state.title}
              </h2>
              <p className="preview-page__highlight-description">{state.description}</p>

              <div className="preview-page__highlight-details">
                <button
                  className="preview-page__highlight-toggle"
                  type="button"
                  aria-expanded={Boolean(expandedHighlightSections[`${state.key}-details`])}
                  aria-controls={`preview-highlight-${state.key}-details`}
                  onClick={() => toggleHighlightSection(`${state.key}-details`)}
                >
                  Detail pengiriman
                  <span className="preview-page__highlight-toggle-arrow" aria-hidden="true" />
                </button>
                <div
                  id={`preview-highlight-${state.key}-details`}
                  className="preview-page__highlight-details-grid"
                  data-expanded={Boolean(expandedHighlightSections[`${state.key}-details`])}
                >
                  <dl className="preview-page__highlight-detail-list">
                    <div className="preview-page__highlight-detail">
                      <dt>Dari</dt>
                      <dd>
                        Bayu Fadayan{" "}
                        <span className="preview-page__highlight-detail-note">(Anda)</span>
                      </dd>
                    </div>
                    <div className="preview-page__highlight-detail">
                      <dt>Ke</dt>
                      <dd>
                        Bapak Fugos Slavina
                        <span className="preview-page__highlight-detail-alias">
                          Nama asli: Fugos Alianda
                        </span>
                      </dd>
                    </div>
                  </dl>
                  <dl className="preview-page__highlight-detail-list">
                    <div className="preview-page__highlight-detail">
                      <dt>Asal</dt>
                      <dd>Pabrik Sentul</dd>
                    </div>
                    <div className="preview-page__highlight-detail">
                      <dt>Tujuan</dt>
                      <dd>Grand Wijaya</dd>
                    </div>
                    <br className="break" />
                  </dl>
                </div>
              </div>
            </div>
            <div className="preview-page__highlight-side">
              <button
                className="preview-page__highlight-toggle"
                type="button"
                aria-expanded={Boolean(expandedHighlightSections[`${state.key}-summary`])}
                aria-controls={`preview-highlight-${state.key}-summary`}
                onClick={() => toggleHighlightSection(`${state.key}-summary`)}
              >
                Ringkasan pengiriman
                <span className="preview-page__highlight-toggle-arrow" aria-hidden="true" />
              </button>
              <div
                id={`preview-highlight-${state.key}-summary`}
                className="preview-page__highlight-summary"
                data-expanded={Boolean(expandedHighlightSections[`${state.key}-summary`])}
              >
                <dl className="preview-page__highlight-summary-meta">
                  <div>
                    <dt>Lokasi terakhir</dt>
                    <dd>Pabrik Sentul</dd>
                  </div>
                  <div>
                    <dt>Kategori</dt>
                    <dd>Dokumen</dd>
                  </div>
                  <div>
                    <dt>Jumlah item</dt>
                    <dd>1</dd>
                  </div>
                </dl>
                <p className="preview-page__highlight-summary-note">
                  <strong> Catatan:</strong> Serahkan langsung kepada penerima.
                </p>
              </div>
            </div>
          </section>
        ))}
      </div>

      <section
        className="preview-page__shipment-panel"
        aria-label="Aksi dokumen dan QR code pengiriman"
      >
        <div className="preview-page__pdf-actions">
          <div className="preview-page__pdf-action-list">
            <button
              className="preview-page__pdf-action preview-page__pdf-action--download"
              type="button"
              disabled
            >
              <Download size={18} aria-hidden="true" />
              Download PDF
            </button>
            <button
              className="preview-page__pdf-action preview-page__pdf-action--preview"
              type="button"
              disabled
            >
              <Eye size={18} aria-hidden="true" />
              Preview PDF
            </button>
            <button
              className="preview-page__pdf-action preview-page__pdf-action--print"
              type="button"
              disabled
            >
              <Printer size={18} aria-hidden="true" />
              Print PDF
            </button>
          </div>
        </div>
        <div className="preview-page__shipment-secondary-actions">
          <button
            className="preview-page__shipment-qr"
            type="button"
            onClick={() => setIsQrOpen(true)}
          >
            <QrCode size={18} aria-hidden="true" />
            Buka QR Code
          </button>
          <button
            className="preview-page__shipment-cancel"
            type="button"
            onClick={() => setIsCancelOpen(true)}
            disabled={isShipmentCancelled}
          >
            <CircleX size={18} aria-hidden="true" />
            {isShipmentCancelled ? "Pengiriman dibatalkan" : "Batalkan Pengiriman"}
          </button>
        </div>
      </section>

      <div className="preview-page__body">
        <div className="preview-page__content">
          {routeExamples.map((example) => (
            <section
              key={example.key}
              className="preview-page__route"
              aria-labelledby={`preview-route-${example.key}`}
            >
              <h2 id={`preview-route-${example.key}`} className="preview-page__route-title">
                Riwayat rute
              </h2>
              <ol
                className={`preview-page__route-list${example.stops.length > 4 ? " preview-page__route-list--wrap" : ""}`}
                style={{
                  "--route-stop-count": example.stops.length,
                  "--route-track-width": `${12 + Math.min(example.stops.length, 4) * 8}rem`,
                }}
              >
                {example.stops.map((stop) => (
                  <li
                    key={`${example.key}-${stop.label}`}
                    className={`preview-page__route-stop preview-page__route-stop--${stop.status}${stop.line ? ` preview-page__route-stop--line-${stop.line}` : ""}${stop.lastKnown ? " preview-page__route-stop--last-known" : ""}`}
                  >
                    <span className="preview-page__route-marker" aria-hidden="true" />
                    {stop.line === "moving" && <RouteMotion />}
                    <span className="preview-page__route-label">{stop.label}</span>
                    <span className="preview-page__route-place">{stop.place}</span>
                  </li>
                ))}
              </ol>
            </section>
          ))}

          <section className="preview-page__activity" aria-labelledby="preview-activity-title">
            <h2 id="preview-activity-title" className="preview-page__activity-title">
              Riwayat aktivitas
            </h2>
            <ol className="preview-page__activity-list">
              <li className="preview-page__activity-item preview-page__activity-item--suggested">
                <span className="preview-page__activity-marker" aria-hidden="true" />
                <div className="preview-page__activity-entry">
                  <p className="preview-page__activity-suggestion-label">Tahap berikutnya</p>
                  <h3 className="preview-page__activity-entry-title">Tiba di Grand Wijaya</h3>
                  <p className="preview-page__activity-entry-description">
                    Menunggu konfirmasi tiba dari driver.
                  </p>
                </div>
              </li>
              {trackingEvents.map((event, index) => (
                <li
                  key={event.dateTime}
                  className={`preview-page__activity-item ${index === 0 ? "preview-page__activity-item--latest" : "preview-page__activity-item--past"}`}
                >
                  <span className="preview-page__activity-marker" aria-hidden="true" />
                  <div className="preview-page__activity-entry">
                    <div className="preview-page__activity-entry-heading">
                      <h3 className="preview-page__activity-entry-title">{event.title}</h3>
                      <time dateTime={event.dateTime}>{event.time}</time>
                    </div>
                    <p className="preview-page__activity-entry-description">{event.description}</p>
                    {event.type === "at_location" ? (
                      <a
                        className="preview-page__activity-entry-proof"
                        href="#preview-proofs-title"
                      >
                        Lihat bukti pengiriman
                      </a>
                    ) : (
                      <p className="preview-page__activity-entry-driver">{event.actor}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="preview-page__aside" aria-label="Informasi pengiriman">
          {/* <ShipmentDocuments
            documents={shortDocumentList}
            headingId="preview-items-title-short"
            onOpen={openDocument}
          /> */}

          <ShipmentDocuments
            documents={longDocumentList}
            headingId="preview-items-title-long"
            expanded={isLongDocumentListExpanded}
            onToggle={() => setIsLongDocumentListExpanded((current) => !current)}
            onOpen={openDocument}
          />

          <section className="preview-page__proofs" aria-labelledby="preview-proofs-title">
            <div className="preview-page__proofs-heading">
              <h2 id="preview-proofs-title">Bukti pengiriman</h2>
              <span>2 foto</span>
            </div>
            <ul className="preview-page__proofs-list">
              <li>
                <div className="preview-page__proof-overview">
                  <span className="preview-page__proof-photo" aria-hidden="true">
                    <Camera size={19} />
                    <span>Foto</span>
                  </span>
                  <div className="preview-page__proof-info">
                    <h3>Bukti sampai</h3>
                    <p>Pabrik Bantul</p>
                    <time dateTime="2026-03-24T08:45:00+07:00">24 Mar 2026, 08.45 WIB</time>
                  </div>
                </div>
                <p className="preview-page__proof-actor">
                  Foto oleh <strong>Andi Pratama</strong> &middot; Driver
                </p>
              </li>
              <li>
                <div className="preview-page__proof-overview">
                  <span className="preview-page__proof-photo" aria-hidden="true">
                    <Camera size={19} />
                    <span>Foto</span>
                  </span>
                  <div className="preview-page__proof-info">
                    <h3>Bukti sampai</h3>
                    <p>Pabrik Sentul</p>
                    <time dateTime="2026-03-24T07:00:00+07:00">24 Mar 2026, 07.00 WIB</time>
                  </div>
                </div>
                <p className="preview-page__proof-actor">
                  Foto oleh <strong>Andi Pratama</strong> &middot; Driver
                </p>
              </li>
            </ul>
          </section>
        </aside>
      </div>

      <Modal
        show={isCancelOpen}
        onHide={() => setIsCancelOpen(false)}
        centered
        className="preview-page__cancel-modal"
        aria-labelledby="preview-cancel-title"
      >
        <Modal.Header closeButton closeLabel="Tutup konfirmasi pembatalan">
          <Modal.Title id="preview-cancel-title" as="h2">
            Batalkan pengiriman?
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Pengiriman <strong>{shipmentCode}</strong> akan dihentikan. Tindakan ini tidak dapat
          dibatalkan.
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="preview-page__cancel-back"
            onClick={() => setIsCancelOpen(false)}
          >
            Kembali
          </button>
          <button
            type="button"
            className="preview-page__cancel-confirm"
            onClick={handleCancelShipment}
          >
            Ya, batalkan
          </button>
        </Modal.Footer>
      </Modal>

      <Modal
        show={isDocumentOpen}
        onHide={() => setIsDocumentOpen(false)}
        centered
        fullscreen="sm-down"
        className="preview-page__document-modal"
        aria-labelledby="preview-document-title"
      >
        <Modal.Header closeButton closeLabel="Tutup pratinjau dokumen">
          <div>
            <Modal.Title id="preview-document-title" as="h2">
              {selectedDocument.name}
            </Modal.Title>
            <p>Gambar contoh, bukan lampiran asli</p>
          </div>
        </Modal.Header>
        <Modal.Body>
          <div className="preview-page__document-stage">
            <img
              src={sampleInvoiceUrl}
              alt={`Contoh ${selectedDocument.name.toLowerCase()}, bukan lampiran asli`}
              style={{
                width: `min(${documentZoom * 100}%, ${documentZoom * 30}rem, ${documentZoom * 47}dvh)`,
              }}
            />
          </div>
        </Modal.Body>
        <Modal.Footer>
          <div className="preview-page__document-zoom" role="group" aria-label="Perbesaran gambar">
            <button
              type="button"
              onClick={() => setDocumentZoom((current) => Math.max(0.5, current - 0.25))}
              disabled={documentZoom <= 0.5}
            >
              <ZoomOut size={18} aria-hidden="true" />
              Perkecil
            </button>
            <span aria-live="polite">{Math.round(documentZoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setDocumentZoom((current) => Math.min(2.5, current + 0.25))}
              disabled={documentZoom >= 2.5}
            >
              <ZoomIn size={18} aria-hidden="true" />
              Perbesar
            </button>
          </div>
          <a href={sampleInvoiceUrl} download={`contoh-${selectedDocument.id}.svg`}>
            <Download size={18} aria-hidden="true" />
            Download contoh
          </a>
        </Modal.Footer>
      </Modal>

      <Modal
        show={isQrOpen}
        onHide={() => setIsQrOpen(false)}
        centered
        className="preview-page__qr-modal"
        aria-labelledby="preview-qr-title"
      >
        <Modal.Header closeButton closeLabel="Tutup QR code">
          <Modal.Title id="preview-qr-title" as="h2">
            QR code pengiriman
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="preview-page__qr-content">
            <img src={qrDataUrl} alt={`QR code untuk ${shipmentCode}`} />
            <p>{shipmentCode}</p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button type="button" onClick={handlePreviewQr}>
            <Eye size={18} aria-hidden="true" />
            Preview
          </button>
          <a href={qrDataUrl} download={`qrcode-${shipmentCode}.svg`}>
            <Download size={18} aria-hidden="true" />
            Download
          </a>
          <button type="button" onClick={() => window.print()}>
            <Printer size={18} aria-hidden="true" />
            Print
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
