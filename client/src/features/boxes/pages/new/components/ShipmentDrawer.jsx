import {
  Box,
  ChevronDown,
  ChevronUp,
  Inbox,
  MapPin,
  PackageCheck,
  Search,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import styles from "../PicManageBoxPage.module.css";

function TargetBoxSummary({ box, onChangeTarget }) {
  if (!box) {
    return (
      <div className={styles.drawerTargetEmpty}>
        <Box size={20} />
        <div>
          <strong>Box tujuan belum dipilih</strong>
          <span>Pilih shipment terlebih dahulu, lalu tentukan box tujuan.</span>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.drawerTargetBox}>
      <div className={styles.drawerTargetIcon}><Box size={20} /></div>
      <div>
        <span>BOX TUJUAN</span>
        <strong>{box.code}</strong>
        <small>{box.name} {box.dateCode}</small>
      </div>
      <div className={styles.drawerTargetMeta}>
        <span className={`${styles.drawerTargetStatus} ${box.status === "open" ? styles.statusOpen : styles.statusLocked}`}>
          {box.status === "open" ? "Terbuka" : "Siap dijemput"}
        </span>
        <strong>{box.shipmentCount} shipment</strong>
        <button type="button" onClick={onChangeTarget}>Ganti</button>
      </div>
    </div>
  );
}

function ShipmentRow({ shipment, selected, expanded, onToggle, onToggleExpand }) {
  return (
    <article className={`${styles.drawerShipmentRow} ${selected ? styles.drawerShipmentRowSelected : ""}`}>
      <label className={styles.drawerShipmentMain}>
        <input type="checkbox" checked={selected} onChange={onToggle} />
        <span className={styles.customCheckbox}><PackageCheck size={13} /></span>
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
      </label>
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

  function requestClose() {
    if (selectedIds.length > 0) {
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
    if (selectedIds.length === 0) return;
    if (!targetBox) {
      setShowBoxPicker(true);
      return;
    }
    onConfirm({ shipmentIds: selectedIds, targetBox });
  }

  const instruction = targetBox
    ? `Pilih shipment untuk dimasukkan ke ${targetBox.code}`
    : "Pilih satu atau beberapa shipment untuk diproses sekaligus";

  return (
    <div className={styles.drawerBackdrop} onMouseDown={(event) => event.target === event.currentTarget && requestClose()}>
      <aside className={styles.shipmentDrawer} role="dialog" aria-modal="true" aria-labelledby="shipment-drawer-title">
        <div className="airmail-stripe" />
        <header className={styles.drawerHeader}>
          <div className={styles.drawerHeaderIcon}><Inbox size={20} /></div>
          <div>
            <h2 id="shipment-drawer-title">Antrean Shipment</h2>
            <p>{instruction}</p>
          </div>
          <button type="button" onClick={requestClose} aria-label="Tutup antrean shipment"><X size={18} /></button>
        </header>

        <div className={styles.drawerBody}>
          <TargetBoxSummary box={targetBox} onChangeTarget={() => setShowBoxPicker(true)} />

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
            {filteredShipments.map((shipment) => (
              <ShipmentRow
                key={shipment.id}
                shipment={shipment}
                selected={selectedIds.includes(shipment.id)}
                expanded={expandedIds.includes(shipment.id)}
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
            {filteredShipments.length === 0 && (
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
                  <span><strong>{box.code}</strong><small>{box.name} · {box.shipmentCount} shipment</small></span>
                </button>
              ))}
            </div>
          </div>
        )}

        <footer className={styles.drawerActionBar}>
          <div><strong>{selectedIds.length} shipment dipilih</strong><span>{targetBox ? `Tujuan: ${targetBox.code}` : "Box tujuan belum dipilih"}</span></div>
          <button type="button" disabled={selectedIds.length === 0} onClick={handlePrimaryAction}>
            {targetBox ? `Masukkan ke ${targetBox.code}` : "Pilih box tujuan"}
          </button>
        </footer>

        {showDiscardConfirm && (
          <div className={styles.drawerConfirmOverlay}>
            <div>
              <h3>Batalkan pilihan shipment?</h3>
              <p>{selectedIds.length} shipment yang sudah dipilih akan dilepas.</p>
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
