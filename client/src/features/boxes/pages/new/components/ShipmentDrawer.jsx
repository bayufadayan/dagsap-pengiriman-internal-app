import {
  Box,
  ChevronDown,
  ChevronUp,
  Inbox,
  LoaderCircle,
  MapPin,
  PackageCheck,
  RefreshCcw,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import styles from "../PicManageBoxPage.module.css";

const getBoxDisplayName = (box) => box?.name?.trim() || "Box belum diberi nama";

function ShipmentRow({ shipment, selected, expanded, selectable, onToggle, onToggleExpand }) {
  return (
    <article className={`${styles.drawerShipmentRow} ${selected ? styles.drawerShipmentRowSelected : ""}`}>
      <div className={`${styles.drawerShipmentMain} ${!selectable ? styles.drawerShipmentMainReadonly : ""}`}>
        {selectable ? (
          <label className={styles.drawerShipmentSelector} aria-label={`Pilih ${shipment.code}`}>
            <input type="checkbox" checked={selected} onChange={onToggle} />
            <span className={styles.customCheckbox}><PackageCheck size={13} /></span>
          </label>
        ) : (
          <span className={styles.drawerShipmentReceiveIcon} title="Shipment tujuan akhir tidak dapat dimasukkan ke box">
            <ShieldCheck size={15} />
          </span>
        )}
        <div>
          <div className={styles.drawerShipmentCodeRow}>
            <strong>{shipment.code}</strong>
            <span>{shipment.time}</span>
          </div>
          <p>{shipment.recipient}</p>
          <div className={styles.drawerShipmentRoute}>
            <MapPin size={13} />
            <span>{shipment.sender}</span>
            <span>→</span>
            <span>{shipment.destination}</span>
          </div>
        </div>
      </div>
      <button
        type="button"
        className={styles.expandShipmentButton}
        onClick={onToggleExpand}
        aria-label={`${expanded ? "Tutup" : "Buka"} detail ${shipment.code}`}
      >
        {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {expanded && (
        <div className={styles.drawerShipmentDetails}>
          <span>Jenis kiriman</span><strong>{shipment.type}</strong>
          <span>Unit pengirim</span><strong>{shipment.sender}</strong>
          <span>Tujuan akhir</span><strong>{shipment.destination}</strong>
        </div>
      )}
    </article>
  );
}

export default function ShipmentDrawer({
  targetBox: initialTargetBox,
  boxes,
  readyBoxShipments,
  readyReceiveShipments,
  isLoading = false,
  errorMessage = "",
  isSubmitting = false,
  onRefresh,
  onClose,
  onConfirm,
}) {
  const [activeTab, setActiveTab] = useState("readyBox");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [expandedIds, setExpandedIds] = useState([]);
  const [targetBox, setTargetBox] = useState(initialTargetBox);
  const [showBoxPicker, setShowBoxPicker] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  const currentShipments = activeTab === "readyBox" ? readyBoxShipments : readyReceiveShipments;
  const filteredShipments = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return currentShipments;

    return currentShipments.filter((shipment) =>
      [shipment.code, shipment.recipient, shipment.sender, shipment.destination]
        .some((value) => value.toLowerCase().includes(keyword)),
    );
  }, [currentShipments, search]);

  const validSelectedIds = useMemo(() => {
    const selectableIds = new Set(readyBoxShipments.map((shipment) => shipment.id));
    return selectedIds.filter((id) => selectableIds.has(id));
  }, [readyBoxShipments, selectedIds]);

  function requestClose() {
    if (validSelectedIds.length > 0) {
      setShowDiscardConfirm(true);
      return;
    }
    onClose();
  }

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleEscape(event) {
      if (event.key !== "Escape") return;
      if (showDiscardConfirm) setShowDiscardConfirm(false);
      else requestClose();
    }

    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  });

  function toggleShipment(shipmentId) {
    setSelectedIds((current) =>
      current.includes(shipmentId) ? current.filter((id) => id !== shipmentId) : [...current, shipmentId],
    );
  }

  function handlePrimaryAction() {
    if (validSelectedIds.length === 0) return;
    if (!targetBox) {
      setShowBoxPicker(true);
      return;
    }
    onConfirm({ shipmentIds: validSelectedIds, targetBox });
  }

  return (
    <div className={styles.drawerBackdrop} onMouseDown={(event) => event.target === event.currentTarget && requestClose()}>
      <aside className={styles.shipmentDrawer} role="dialog" aria-modal="true" aria-labelledby="shipment-drawer-title">
        <div className="airmail-stripe" />
        <header className={styles.drawerHeader}>
          <div className={styles.drawerHeaderIcon}><Box size={20} /></div>
          <div>
            <span className={styles.drawerHeaderEyebrow}>BOX TUJUAN</span>
            <h2
              id="shipment-drawer-title"
              className={!targetBox?.name?.trim() ? styles.drawerHeaderUnnamed : ""}
            >
              {targetBox ? getBoxDisplayName(targetBox) : "Box tujuan belum dipilih"}
            </h2>
            <p>{targetBox?.code || "Pilih box sebelum memproses shipment"}</p>
            <button type="button" className={styles.drawerChangeBoxButton} onClick={() => setShowBoxPicker(true)}>
              {targetBox ? "Ganti box" : "Pilih box"}
            </button>
          </div>
          <button type="button" onClick={requestClose} aria-label="Tutup antrean shipment"><X size={18} /></button>
        </header>

        <div className={styles.drawerBody}>
          <div className={styles.drawerTabs} role="tablist" aria-label="Kategori antrean shipment">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "readyBox"}
              className={activeTab === "readyBox" ? styles.drawerTabActive : ""}
              onClick={() => setActiveTab("readyBox")}
            >
              Siap Dikemas <span>{readyBoxShipments.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "readyReceive"}
              className={activeTab === "readyReceive" ? styles.drawerTabActive : ""}
              onClick={() => setActiveTab("readyReceive")}
            >
              Siap Diterima <span>{readyReceiveShipments.length}</span>
            </button>
          </div>

          <label className={styles.drawerSearch}>
            <Search size={16} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari kode, penerima, atau tujuan..."
              aria-label="Cari shipment"
            />
          </label>

          <div className={styles.drawerShipmentList}>
            {isLoading && (
              <div className={styles.drawerEmpty}><LoaderCircle size={24} className="spin" /><span>Memuat antrean shipment...</span></div>
            )}
            {!isLoading && errorMessage && (
              <div className={styles.drawerEmpty}>
                <span>{errorMessage}</span>
                <button type="button" className={styles.drawerRetryButton} onClick={onRefresh}>
                  <RefreshCcw size={14} /> Coba lagi
                </button>
              </div>
            )}
            {!isLoading && !errorMessage && filteredShipments.map((shipment) => (
              <ShipmentRow
                key={shipment.id}
                shipment={shipment}
                selected={selectedIds.includes(shipment.id)}
                expanded={expandedIds.includes(shipment.id)}
                selectable={activeTab === "readyBox" && shipment.canEnterBox}
                onToggle={() => toggleShipment(shipment.id)}
                onToggleExpand={() =>
                  setExpandedIds((current) =>
                    current.includes(shipment.id)
                      ? current.filter((id) => id !== shipment.id)
                      : [...current, shipment.id],
                  )
                }
              />
            ))}
            {!isLoading && !errorMessage && filteredShipments.length === 0 && (
              <div className={styles.drawerEmpty}><Inbox size={24} /><span>Shipment tidak ditemukan.</span></div>
            )}
          </div>
        </div>

        {showBoxPicker && (
          <div className={styles.drawerBoxPicker}>
            <div><strong>Pilih box tujuan</strong><button type="button" onClick={() => setShowBoxPicker(false)}><X size={16} /></button></div>
            <div>
              {boxes.map((box) => (
                <button
                  key={box.id}
                  type="button"
                  className={targetBox?.id === box.id ? styles.drawerBoxOptionActive : ""}
                  onClick={() => {
                    setTargetBox(box);
                    setShowBoxPicker(false);
                  }}
                >
                  <Box size={17} />
                  <span><strong>{getBoxDisplayName(box)}</strong><small>{box.code} · {box.shipmentCount} shipment</small></span>
                </button>
              ))}
            </div>
          </div>
        )}

        <footer className={styles.drawerActionBar}>
          {activeTab === "readyBox" ? (
            <>
              <div><strong>{validSelectedIds.length} shipment dipilih</strong><span>{targetBox ? `Tujuan: ${targetBox.code}` : "Box tujuan belum dipilih"}</span></div>
              <button type="button" disabled={validSelectedIds.length === 0 || isSubmitting} onClick={handlePrimaryAction}>
                {isSubmitting ? "Memproses..." : targetBox ? `Masukkan ke ${targetBox.code}` : "Pilih box tujuan"}
              </button>
            </>
          ) : (
            <div className={styles.drawerReceiveNotice}>
              <ShieldCheck size={17} />
              <span>Shipment tujuan akhir tidak dapat dimasukkan kembali ke box.</span>
            </div>
          )}
        </footer>

        {showDiscardConfirm && (
          <div className={styles.drawerConfirmOverlay}>
            <div>
              <h3>Batalkan pilihan shipment?</h3>
              <p>{validSelectedIds.length} shipment yang sudah dipilih akan dilepas.</p>
              <div>
                <button type="button" onClick={() => setShowDiscardConfirm(false)}>Kembali</button>
                <button type="button" onClick={onClose}>Ya, tutup drawer</button>
              </div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
