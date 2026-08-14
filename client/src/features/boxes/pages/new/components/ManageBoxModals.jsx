import {
  Box,
  Check,
  CheckCircle2,
  Clock3,
  MapPin,
  ListChecks,
  PackageCheck,
  PencilLine,
  Route,
  Save,
  Truck,
  UserRoundCheck,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

import { DriverAvatar } from "./DriverRoster";
import styles from "../PicManageBoxPage.module.css";

const getBoxDisplayName = (box) => box?.name?.trim() || "Box belum diberi nama";

function ModalShell({ children, onClose, maxWidth = 620, titleId }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleEscape(event) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div className={styles.modalBackdrop} onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section
        className={styles.modalCard}
        style={{ maxWidth }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className={`airmail-stripe ${styles.modalStripe}`} />
        {children}
      </section>
    </div>
  );
}

function ModalHeader({ icon: Icon, eyebrow, title, description, onClose, titleId }) {
  return (
    <header className={styles.modalHeader}>
      <div className={styles.modalHeadingIcon}>
        <Icon size={20} />
      </div>
      <div>
        <span>{eyebrow}</span>
        <h2 id={titleId}>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      <button type="button" className={styles.modalClose} onClick={onClose} aria-label="Tutup modal">
        <X size={17} />
      </button>
    </header>
  );
}

function SummaryMetric({ icon: Icon, label, value }) {
  return (
    <div className={styles.summaryMetric}>
      <Icon size={17} />
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export function DriverAssignmentModal({ box, drivers, assignedDriver, onClose, onAssignDriver }) {
  const [selectedDriverId, setSelectedDriverId] = useState(assignedDriver?.id || "");
  const availableDrivers = drivers.filter((driver) => driver.status === "available");

  function handleConfirm() {
    const driver = drivers.find((item) => item.id === selectedDriverId);
    if (driver) onAssignDriver(box, driver);
  }

  return (
    <ModalShell onClose={onClose} maxWidth={620} titleId="assign-driver-title">
      <ModalHeader
        icon={UserRoundCheck}
        eyebrow="PENUGASAN DRIVER"
        title="Pilih driver di lokasi"
        description={`Tugaskan driver yang akan bertanggung jawab membawa ${box.code}.`}
        onClose={onClose}
        titleId="assign-driver-title"
      />

      <div className={styles.modalBody}>
        <div className={styles.assignmentBoxInfo}>
          <span className={styles.boxChoiceIcon}><Box size={18} /></span>
          <div>
            <strong>{getBoxDisplayName(box)} {box.dateCode}</strong>
            <small>{box.code} · {box.shipmentCount} shipment</small>
          </div>
        </div>

        <p className={styles.modalSectionLabel}>DRIVER TERSEDIA DI LOKASI</p>
        <div className={styles.driverPickerList}>
          {availableDrivers.map((driver) => {
            const selected = selectedDriverId === driver.id;

            return (
              <button
                key={driver.id}
                type="button"
                className={selected ? styles.driverPickerSelected : ""}
                onClick={() => setSelectedDriverId(driver.id)}
              >
                <DriverAvatar driver={driver} />
                <span><strong>{driver.name}</strong><small>{driver.vehicle} · Siap ditugaskan</small></span>
                {selected && <CheckCircle2 size={19} />}
              </button>
            );
          })}
        </div>
      </div>

      <footer className={styles.modalFooter}>
        <button type="button" className={styles.secondaryButton} onClick={onClose}>Batal</button>
        <button type="button" className={styles.primaryButton} disabled={!selectedDriverId} onClick={handleConfirm}>
          <UserRoundCheck size={16} /> Konfirmasi driver
        </button>
      </footer>
    </ModalShell>
  );
}

export function BoxSummaryModal({ box, drivers, assignedDriver, onClose, onAssignDriver }) {
  const [showDrivers, setShowDrivers] = useState(false);
  const [selectedDriverId, setSelectedDriverId] = useState(assignedDriver?.id || "");
  const availableDrivers = drivers.filter((driver) => driver.status === "available");

  function handleConfirmDriver() {
    const driver = drivers.find((item) => item.id === selectedDriverId);
    if (driver) onAssignDriver(box, driver);
  }

  return (
    <ModalShell onClose={onClose} maxWidth={720} titleId="box-summary-title">
      <ModalHeader
        icon={Box}
        eyebrow="RINGKASAN BOX"
        title={box.code}
        description={`${getBoxDisplayName(box)} · ${box.date}`}
        onClose={onClose}
        titleId="box-summary-title"
      />

      <div className={styles.modalBody}>
        {!showDrivers ? (
          <>
            <div className={styles.summaryHero}>
              <div className={styles.summaryBoxIllustration}><Box size={32} /></div>
              <div>
                <span className={styles.summaryStatus}>{box.status.replaceAll("_", " ")}</span>
                <h3>{getBoxDisplayName(box)}</h3>
                <p><MapPin size={14} /> {box.origin ? `${box.origin} → ` : ""}{box.destination}</p>
              </div>
              <button type="button" className={styles.assignDriverButton} onClick={() => setShowDrivers(true)}>
                <UserRoundCheck size={16} />
                {assignedDriver || box.driverName ? "Ganti driver" : "Tugaskan driver"}
              </button>
            </div>

            <div className={styles.summaryMetrics}>
              <SummaryMetric icon={PackageCheck} label="Isi box" value={`${box.shipmentCount} shipment`} />
              <SummaryMetric icon={Clock3} label="Update terakhir" value={box.eta || box.updatedAt} />
              <SummaryMetric
                icon={Truck}
                label="Driver"
                value={assignedDriver?.name || box.driverName || "Belum ditentukan"}
              />
            </div>

            <div className={styles.summaryRoute}>
              <Route size={17} />
              <div><span>RUTE TUJUAN</span><strong>{box.destination}</strong></div>
              <div><span>STATUS OPERASIONAL</span><strong>{box.status === "open" ? "Dapat menerima shipment" : "Siap diproses"}</strong></div>
            </div>

            <p className={styles.modalSectionLabel}>SHIPMENT DI DALAM BOX</p>
            <div className={styles.summaryShipmentList}>
              {box.shipments.map((shipment) => (
                <div key={shipment.id}>
                  <span className={styles.summaryShipmentIcon}><PackageCheck size={15} /></span>
                  <div><strong>{shipment.code}</strong><small>{shipment.recipient} · {shipment.destination}</small></div>
                  <Check size={15} />
                </div>
              ))}
              {box.shipments.length === 0 && <div className={styles.summaryEmpty}>Belum ada shipment di dalam box.</div>}
              {box.shipmentCount > box.shipments.length && (
                <button type="button" className={styles.showMoreButton}>
                  Lihat {box.shipmentCount - box.shipments.length} shipment lainnya
                </button>
              )}
            </div>
          </>
        ) : (
          <div className={styles.driverPicker}>
            <div className={styles.driverPickerIntro}>
              <UserRoundCheck size={21} />
              <div><h3>Tugaskan driver</h3><p>Pilih driver yang akan bertanggung jawab membawa {box.code}.</p></div>
            </div>
            <div className={styles.driverPickerList}>
              {availableDrivers.map((driver) => {
                const selected = selectedDriverId === driver.id;
                return (
                  <button
                    key={driver.id}
                    type="button"
                    className={selected ? styles.driverPickerSelected : ""}
                    onClick={() => setSelectedDriverId(driver.id)}
                  >
                    <DriverAvatar driver={driver} />
                    <span><strong>{driver.name}</strong><small>{driver.vehicle} · Tersedia di lokasi</small></span>
                    {selected && <CheckCircle2 size={19} />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <footer className={styles.modalFooter}>
        {showDrivers ? (
          <>
            <button type="button" className={styles.secondaryButton} onClick={() => setShowDrivers(false)}>Kembali</button>
            <button type="button" className={styles.primaryButton} disabled={!selectedDriverId} onClick={handleConfirmDriver}>
              <UserRoundCheck size={16} /> Konfirmasi driver
            </button>
          </>
        ) : (
          <button type="button" className={styles.secondaryButton} onClick={onClose}>Tutup</button>
        )}
      </footer>
    </ModalShell>
  );
}

export function RenameBoxModal({ box, isSubmitting, onClose, onSave }) {
  const [name, setName] = useState(box?.name || "");
  const normalizedName = name.trim();
  const currentName = box?.name?.trim() || "";

  function handleSubmit(event) {
    event.preventDefault();
    if (normalizedName === currentName) return;
    onSave(normalizedName || null);
  }

  return (
    <ModalShell onClose={onClose} maxWidth={500} titleId="rename-box-title">
      <ModalHeader
        icon={PencilLine}
        eyebrow="IDENTITAS BOX"
        title="Ubah Nama Box"
        description={`Atur nama yang mudah dikenali untuk ${box.code}.`}
        onClose={onClose}
        titleId="rename-box-title"
      />

      <form onSubmit={handleSubmit}>
        <div className={styles.modalBody}>
          <div className={styles.renameBoxCode}>{box.code}</div>
          <label className={styles.renameBoxField}>
            <span>Nama box</span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Masukkan nama box"
              maxLength={120}
              autoFocus
            />
            <small>Kosongkan nama jika ingin menampilkan status “Box belum diberi nama”.</small>
          </label>
        </div>

        <footer className={styles.modalFooter}>
          <button type="button" className={styles.secondaryButton} onClick={onClose} disabled={isSubmitting}>
            Batal
          </button>
          <button
            type="submit"
            className={styles.primaryButton}
            disabled={isSubmitting || normalizedName === currentName}
          >
            <Save size={16} /> {isSubmitting ? "Menyimpan..." : "Simpan Nama"}
          </button>
        </footer>
      </form>
    </ModalShell>
  );
}

export function BoxShipmentListModal({ box, onClose, onViewDetail }) {
  const shipments = box?.shipments || [];

  return (
    <ModalShell onClose={onClose} maxWidth={620} titleId="box-shipment-list-title">
      <ModalHeader
        icon={ListChecks}
        eyebrow="DAFTAR SHIPMENT"
        title={getBoxDisplayName(box)}
        description={`${box.code} · ${box.shipmentCount} shipment`}
        onClose={onClose}
        titleId="box-shipment-list-title"
      />

      <div className={styles.modalBody}>
        <div className={styles.boxShipmentModalList}>
          {shipments.map((shipment, index) => (
            <article key={shipment.id || shipment.code}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <div>
                <strong>{shipment.code}</strong>
                <small>{shipment.recipient} · {shipment.destination}</small>
              </div>
              <PackageCheck size={16} />
            </article>
          ))}

          {shipments.length === 0 && (
            <div className={styles.boxShipmentModalEmpty}>
              <ListChecks size={25} />
              <span>Belum ada shipment di dalam box ini.</span>
            </div>
          )}
        </div>
      </div>

      <footer className={styles.modalFooter}>
        <button type="button" className={styles.secondaryButton} onClick={onClose}>Tutup</button>
        <button type="button" className={styles.primaryButton} onClick={() => onViewDetail(box)}>
          Lihat Detail Box
        </button>
      </footer>
    </ModalShell>
  );
}
