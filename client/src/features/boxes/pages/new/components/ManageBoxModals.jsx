import {
  AlertTriangle,
  Box,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Info,
  LockKeyhole,
  LoaderCircle,
  MapPin,
  ListChecks,
  MoveUpRight,
  PackageCheck,
  PencilLine,
  QrCode,
  RefreshCcw,
  Route,
  Save,
  Search,
  Settings,
  Truck,
  Trash2,
  Unlock,
  UserRoundCheck,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import useQrCode from "@/utils/useQrCode";
import { DriverAvatar } from "./DriverRoster";
import styles from "../PicManageBoxPage.module.css";

const getBoxDisplayName = (box) => box?.name?.trim() || "Box belum diberi nama";

function getShipmentTypeLabel(type) {
  const labels = {
    document: "Dokumen",
    dokumen: "Dokumen",
    goods: "Barang",
    barang: "Barang",
  };

  return labels[String(type || "").toLowerCase()] || "Kategori tidak tersedia";
}

function shortenPersonName(name) {
  const words = String(name || "Tidak tersedia")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return words.slice(0, 2).join(" ") || "Tidak tersedia";
}

function getDestinationLabel(name, code) {
  const destinationName = String(name || "Tujuan belum ditentukan").toUpperCase();
  return code ? `${destinationName} (${String(code).toUpperCase()})` : destinationName;
}

function getLocationMenuPosition(control) {
  const bounds = control?.getBoundingClientRect();
  if (!bounds) return null;
  const spaceBelow = window.innerHeight - bounds.bottom - 16;
  const spaceAbove = bounds.top - 16;
  const opensUpward = spaceBelow < 180 && spaceAbove > spaceBelow;
  const maxHeight = Math.min(260, Math.max(120, opensUpward ? spaceAbove - 6 : spaceBelow));

  return {
    top: opensUpward ? bounds.top - maxHeight - 6 : bounds.bottom + 6,
    left: bounds.left,
    width: bounds.width,
    maxHeight,
  };
}

function getDriverLocationMenuPosition(control) {
  const bounds = control?.getBoundingClientRect();
  if (!bounds) return null;

  const viewportPadding = 16;
  const width = Math.min(320, window.innerWidth - viewportPadding * 2);
  const spaceBelow = window.innerHeight - bounds.bottom - viewportPadding;
  const spaceAbove = bounds.top - viewportPadding;
  const opensUpward = spaceBelow < 280 && spaceAbove > spaceBelow;
  const maxHeight = Math.min(290, Math.max(180, opensUpward ? spaceAbove - 8 : spaceBelow - 8));

  return {
    top: opensUpward ? bounds.top - maxHeight - 6 : bounds.bottom + 6,
    left: Math.max(viewportPadding, Math.min(bounds.right - width, window.innerWidth - width - viewportPadding)),
    width,
    maxHeight,
  };
}

function DriverLocationFilter({ locations, value, onChange, disabled = false }) {
  const rootRef = useRef(null);
  const controlRef = useRef(null);
  const menuRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [menuPosition, setMenuPosition] = useState(null);
  const selectedLocation = locations.find((location) => location.id === value);
  const normalizedQuery = query.trim().toLowerCase();
  const filteredLocations = locations.filter((location) =>
    [location.name, location.code]
      .filter(Boolean)
      .some((field) => String(field).toLowerCase().includes(normalizedQuery)),
  );

  useEffect(() => {
    function handleOutsidePointerDown(event) {
      const eventPath = event.composedPath?.() || [];
      const isInsideControl = rootRef.current && eventPath.includes(rootRef.current);
      const isInsideMenu = menuRef.current && eventPath.includes(menuRef.current);

      if (!isInsideControl && !isInsideMenu) {
        setIsOpen(false);
        setQuery("");
        setMenuPosition(null);
      }
    }

    window.addEventListener("pointerdown", handleOutsidePointerDown, true);
    return () => window.removeEventListener("pointerdown", handleOutsidePointerDown, true);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    function syncMenuPosition() {
      setMenuPosition(getDriverLocationMenuPosition(controlRef.current));
    }

    window.addEventListener("resize", syncMenuPosition);
    document.addEventListener("scroll", syncMenuPosition, true);
    return () => {
      window.removeEventListener("resize", syncMenuPosition);
      document.removeEventListener("scroll", syncMenuPosition, true);
    };
  }, [isOpen]);

  function closeMenu() {
    setIsOpen(false);
    setQuery("");
    setMenuPosition(null);
  }

  function selectLocation(locationId) {
    onChange(locationId);
    closeMenu();
  }

  return (
    <div ref={rootRef} className={styles.driverAssignmentLocationFilter}>
      <button
        ref={controlRef}
        type="button"
        className={`${styles.driverAssignmentLocationControl} ${isOpen ? styles.driverAssignmentLocationControlOpen : ""}`}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => {
          if (isOpen) {
            closeMenu();
            return;
          }

          setMenuPosition(getDriverLocationMenuPosition(controlRef.current));
          setIsOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && isOpen) {
            event.stopPropagation();
            closeMenu();
          }
        }}
      >
        <MapPin size={16} />
        <span>
          <small>Lokasi</small>
          <strong>{selectedLocation?.name || "Semua lokasi"}</strong>
        </span>
        <ChevronDown className={isOpen ? styles.driverAssignmentLocationChevronOpen : ""} size={16} />
      </button>

      {isOpen &&
        menuPosition &&
        createPortal(
          <div
            ref={menuRef}
            className={styles.driverAssignmentLocationMenu}
            role="listbox"
            aria-label="Filter lokasi driver"
            style={menuPosition}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.stopPropagation();
                closeMenu();
                controlRef.current?.focus();
              }
            }}
          >
            <label className={styles.driverAssignmentLocationSearch}>
              <Search size={15} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari lokasi atau kode..."
                aria-label="Cari lokasi driver"
                autoFocus
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="Hapus pencarian lokasi">
                  <X size={14} />
                </button>
              )}
            </label>

            <div className={styles.driverAssignmentLocationOptions}>
              {!normalizedQuery && (
                <button
                  type="button"
                  role="option"
                  aria-selected={!value}
                  className={!value ? styles.driverAssignmentLocationOptionSelected : ""}
                  onClick={() => selectLocation("")}
                >
                  <span className={styles.driverAssignmentLocationOptionIcon}>
                    <MapPin size={15} />
                  </span>
                  <span>
                    <strong>Semua lokasi</strong>
                    <small>Tampilkan seluruh driver aktif</small>
                  </span>
                  {!value && <Check size={16} />}
                </button>
              )}

              {filteredLocations.map((location) => {
                const selected = location.id === value;
                return (
                  <button
                    key={location.id}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={selected ? styles.driverAssignmentLocationOptionSelected : ""}
                    onClick={() => selectLocation(location.id)}
                  >
                    <span className={styles.driverAssignmentLocationOptionIcon}>
                      <MapPin size={15} />
                    </span>
                    <span>
                      <strong>{location.name}</strong>
                      <small>{[location.code, `${location.driverCount} driver`].filter(Boolean).join(" · ")}</small>
                    </span>
                    {selected && <Check size={16} />}
                  </button>
                );
              })}

              {filteredLocations.length === 0 && (
                <div className={styles.driverAssignmentLocationEmpty}>Lokasi tidak ditemukan.</div>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

function LocationSearchSelect({
  locations,
  value,
  onChange,
  disabled = false,
  disabledOptionId = "",
  placeholder = "Cari lokasi tujuan...",
}) {
  const rootRef = useRef(null);
  const controlRef = useRef(null);
  const menuRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [menuPosition, setMenuPosition] = useState(null);
  const selectedLocation = locations.find((location) => location.id === value);
  const normalizedQuery = query.trim().toLowerCase();
  const filteredLocations = locations.filter((location) =>
    [location.name, location.code, location.address]
      .filter(Boolean)
      .some((field) => String(field).toLowerCase().includes(normalizedQuery)),
  );

  useEffect(() => {
    function handleOutsideClick(event) {
      if (!rootRef.current?.contains(event.target) && !menuRef.current?.contains(event.target)) {
        setIsOpen(false);
        setQuery("");
        setMenuPosition(null);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    function syncMenuPosition() {
      setMenuPosition(getLocationMenuPosition(controlRef.current));
    }

    window.addEventListener("resize", syncMenuPosition);
    document.addEventListener("scroll", syncMenuPosition, true);
    return () => {
      window.removeEventListener("resize", syncMenuPosition);
      document.removeEventListener("scroll", syncMenuPosition, true);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className={styles.locationSelect}>
      <div
        ref={controlRef}
        className={`${styles.locationSelectControl} ${isOpen ? styles.locationSelectControlOpen : ""}`}
      >
        <Search size={16} />
        <input
          type="text"
          value={
            isOpen ? query : selectedLocation ? getDestinationLabel(selectedLocation.name, selectedLocation.code) : ""
          }
          placeholder={placeholder}
          disabled={disabled}
          onFocus={() => {
            setQuery("");
            setMenuPosition(getLocationMenuPosition(controlRef.current));
            setIsOpen(true);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          aria-expanded={isOpen}
          aria-autocomplete="list"
        />
        <ChevronDown size={16} />
      </div>

      {isOpen &&
        !disabled &&
        menuPosition &&
        createPortal(
          <div ref={menuRef} className={styles.locationSelectMenu} role="listbox" style={menuPosition}>
            {filteredLocations.map((location) => {
              const isDisabled = location.id === disabledOptionId;
              return (
                <button
                  key={location.id}
                  type="button"
                  role="option"
                  aria-selected={location.id === value}
                  disabled={isDisabled}
                  onClick={() => {
                    onChange(location.id);
                    setIsOpen(false);
                    setQuery("");
                    setMenuPosition(null);
                  }}
                >
                  <MapPin size={15} />
                  <span>
                    <strong>{location.name}</strong>
                    <small>{location.code || location.address || "Lokasi tujuan"}</small>
                  </span>
                  {isDisabled && <em>Tujuan saat ini</em>}
                </button>
              );
            })}

            {filteredLocations.length === 0 && (
              <div className={styles.locationSelectEmpty}>Lokasi tidak ditemukan.</div>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}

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
    <header className={`${styles.modalHeader} ${!eyebrow ? styles.modalHeaderWithoutEyebrow : ""}`}>
      <div className={styles.modalHeadingIcon}>
        <Icon size={20} />
      </div>
      <div>
        {eyebrow && <span>{eyebrow}</span>}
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

export function DriverAssignmentModal({
  box,
  drivers,
  assignedDriver,
  isLoading = false,
  isSubmitting = false,
  errorMessage = "",
  onRefresh,
  onClose,
  onAssignDriver,
}) {
  const [selectedDriverId, setSelectedDriverId] = useState(assignedDriver?.id || "");
  const [driverSearch, setDriverSearch] = useState("");
  const [selectedLocationId, setSelectedLocationId] = useState("");
  const driverLocations = [
    ...drivers
      .filter((driver) => driver.location?.id)
      .reduce((locations, driver) => {
        const currentLocation = locations.get(driver.location.id);
        locations.set(driver.location.id, {
          ...driver.location,
          driverCount: (currentLocation?.driverCount || 0) + 1,
        });
        return locations;
      }, new Map())
      .values(),
  ].sort((first, second) => first.name.localeCompare(second.name, "id"));
  const normalizedDriverSearch = driverSearch.trim().toLowerCase();
  const filteredDrivers = drivers.filter(
    (driver) =>
      (!selectedLocationId || driver.location?.id === selectedLocationId) &&
      [driver.name, driver.employee_id]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(normalizedDriverSearch)),
  );

  function handleConfirm() {
    const driver = drivers.find((item) => item.id === selectedDriverId);
    if (driver?.isAssignable) onAssignDriver(box, driver);
  }

  function handleLocationFilterChange(locationId) {
    const selectedDriver = drivers.find((driver) => driver.id === selectedDriverId);

    setSelectedLocationId(locationId);
    if (locationId && selectedDriver?.location?.id !== locationId) {
      setSelectedDriverId("");
    }
  }

  return (
    <ModalShell onClose={onClose} maxWidth={760} titleId="assign-driver-title">
      <ModalHeader
        icon={UserRoundCheck}
        title="Pilih driver"
        description={`Tugaskan driver yang akan bertanggung jawab membawa ${box.code}.`}
        onClose={onClose}
        titleId="assign-driver-title"
      />

      <div className={styles.modalBody}>
        <div className={styles.assignmentBoxInfo}>
          <span className={styles.boxChoiceIcon}>
            <Box size={18} />
          </span>
          <div>
            <strong>
              {getBoxDisplayName(box)} {box.dateCode}
            </strong>
            <small>
              {box.code} · {box.shipmentCount} shipment
            </small>
          </div>
        </div>

        {isLoading && (
          <div className={styles.driverAssignmentState}>
            <LoaderCircle size={20} className="spin" /> Memuat driver...
          </div>
        )}
        {!isLoading && errorMessage && (
          <div className={styles.driverAssignmentState}>
            <AlertTriangle size={20} />
            <span>{errorMessage}</span>
            <button type="button" onClick={onRefresh}>
              <RefreshCcw size={14} /> Muat ulang
            </button>
          </div>
        )}
        {!isLoading && !errorMessage && (
          <>
            <div className={styles.driverAssignmentToolbar}>
              <label className={styles.driverAssignmentSearch}>
                <Search size={17} />
                <input
                  type="search"
                  value={driverSearch}
                  onChange={(event) => setDriverSearch(event.target.value)}
                  placeholder="Cari nama atau NIK..."
                  aria-label="Cari driver berdasarkan nama atau NIK"
                  disabled={isSubmitting}
                />
                {driverSearch && (
                  <button
                    type="button"
                    onClick={() => setDriverSearch("")}
                    aria-label="Hapus pencarian driver"
                    disabled={isSubmitting}
                  >
                    <X size={15} />
                  </button>
                )}
              </label>

              <DriverLocationFilter
                locations={driverLocations}
                value={selectedLocationId}
                onChange={handleLocationFilterChange}
                disabled={isSubmitting}
              />
            </div>

            <div className={styles.driverAssignmentGrid}>
              {filteredDrivers.map((driver) => {
                const selected = selectedDriverId === driver.id;
                const isAssignable = Boolean(driver.isAssignable);
                const isBusy = driver.availability === "busy";
                const unavailableReason = driver.unavailableReason || "Tidak dapat ditugaskan";

                return (
                  <button
                    key={driver.id}
                    type="button"
                    className={`${styles.driverAssignmentCard} ${selected ? styles.driverPickerSelected : ""} ${!isAssignable ? styles.driverAssignmentCardUnavailable : ""}`}
                    onClick={() => setSelectedDriverId(driver.id)}
                    disabled={isSubmitting || !isAssignable}
                    title={!isAssignable ? unavailableReason : `Pilih ${driver.name}`}
                  >
                    {!isAssignable && (
                      <span
                        className={`${styles.driverAssignmentBadge} ${isBusy ? styles.driverAssignmentBadgeBusy : styles.driverAssignmentBadgeNoLocation}`}
                      >
                        {unavailableReason}
                      </span>
                    )}
                    <DriverAvatar driver={driver} />
                    <strong>{driver.name}</strong>
                    <small className={styles.driverAssignmentEmployeeId}>
                      {driver.employee_id || "NIK belum tersedia"}
                    </small>
                    <small className={styles.driverAssignmentLocation}>
                      <MapPin size={12} />
                      <span>{driver.location?.name || "Lokasi belum ditentukan"}</span>
                    </small>
                    {selected && <CheckCircle2 className={styles.driverSelectionCheck} size={18} />}
                  </button>
                );
              })}
              {drivers.length === 0 && (
                <div className={styles.driverAssignmentEmpty}>Belum ada driver aktif yang dapat ditampilkan.</div>
              )}
              {drivers.length > 0 && filteredDrivers.length === 0 && (
                <div className={styles.driverAssignmentEmpty}>
                  Driver dengan nama, NIK, atau lokasi tersebut tidak ditemukan.
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <footer className={styles.modalFooter}>
        <button type="button" className={styles.secondaryButton} onClick={onClose} disabled={isSubmitting}>
          Batal
        </button>
        <button
          type="button"
          className={styles.primaryButton}
          disabled={!selectedDriverId || isSubmitting}
          onClick={handleConfirm}
        >
          <UserRoundCheck size={16} /> {isSubmitting ? "Menugaskan..." : "Konfirmasi driver"}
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
              <div className={styles.summaryBoxIllustration}>
                <Box size={32} />
              </div>
              <div>
                <span className={styles.summaryStatus}>{box.status.replaceAll("_", " ")}</span>
                <h3>{getBoxDisplayName(box)}</h3>
                <p>
                  <MapPin size={14} /> {box.origin ? `${box.origin} → ` : ""}
                  {box.destination}
                </p>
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
              <div>
                <span>RUTE TUJUAN</span>
                <strong>{box.destination}</strong>
              </div>
              <div>
                <span>STATUS OPERASIONAL</span>
                <strong>{box.status === "open" ? "Dapat menerima shipment" : "Siap diproses"}</strong>
              </div>
            </div>

            <p className={styles.modalSectionLabel}>SHIPMENT DI DALAM BOX</p>
            <div className={styles.summaryShipmentList}>
              {box.shipments.map((shipment) => (
                <div key={shipment.id}>
                  <span className={styles.summaryShipmentIcon}>
                    <PackageCheck size={15} />
                  </span>
                  <div>
                    <strong>{shipment.code}</strong>
                    <small>
                      {shipment.recipient} · {shipment.destination}
                    </small>
                  </div>
                  <Check size={15} />
                </div>
              ))}
              {box.shipments.length === 0 && (
                <div className={styles.summaryEmpty}>Belum ada shipment di dalam box.</div>
              )}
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
              <div>
                <h3>Tugaskan driver</h3>
                <p>Pilih driver yang akan bertanggung jawab membawa {box.code}.</p>
              </div>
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
                    <span>
                      <strong>{driver.name}</strong>
                      <small>{driver.vehicle} · Tersedia di lokasi</small>
                    </span>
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
            <button type="button" className={styles.secondaryButton} onClick={() => setShowDrivers(false)}>
              Kembali
            </button>
            <button
              type="button"
              className={styles.primaryButton}
              disabled={!selectedDriverId}
              onClick={handleConfirmDriver}
            >
              <UserRoundCheck size={16} /> Konfirmasi driver
            </button>
          </>
        ) : (
          <button type="button" className={styles.secondaryButton} onClick={onClose}>
            Tutup
          </button>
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
      <ModalHeader icon={PencilLine} title="Ubah Nama Box" onClose={onClose} titleId="rename-box-title" />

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

export function EditPicLocationModal({
  location,
  isLoading = false,
  isSubmitting = false,
  errorMessage = "",
  onClose,
  onSave,
}) {
  const [form, setForm] = useState({
    name: location?.name || "",
    code: location?.code || "",
    type: location?.type || "other",
    phone: location?.phone || "",
    location_flow_type: location?.location_flow_type || "standard",
    pickup_assignment_mode: location?.pickup_assignment_mode || "driver_self_service",
    address: location?.address || "",
  });

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (isLoading || isSubmitting || !form.name.trim()) return;

    onSave({
      name: form.name.trim(),
      code: form.code.trim(),
      type: form.type,
      phone: form.phone.trim(),
      location_flow_type: form.location_flow_type,
      pickup_assignment_mode: form.pickup_assignment_mode,
      address: form.address.trim(),
    });
  }

  return (
    <ModalShell onClose={onClose} maxWidth={680} titleId="edit-pic-location-title">
      <ModalHeader icon={Settings} title="Pengaturan Lokasi" onClose={onClose} titleId="edit-pic-location-title" />

      <form onSubmit={handleSubmit}>
        <div className={`${styles.modalBody} ${styles.picLocationForm}`}>
          {isLoading && (
            <div className={styles.picLocationFormState}>
              <LoaderCircle size={20} className="spin" /> Memuat data lokasi...
            </div>
          )}

          {!isLoading && errorMessage && (
            <div className={`${styles.picLocationFormState} ${styles.picLocationFormError}`}>
              <AlertTriangle size={19} /> {errorMessage}
            </div>
          )}

          {!isLoading && location && (
            <div className={styles.picLocationFormGrid}>
              <label className={`${styles.renameBoxField} ${styles.picLocationNameField}`}>
                <span>Nama lokasi</span>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  minLength={2}
                  maxLength={150}
                  required
                  autoFocus
                  disabled={isSubmitting}
                />
              </label>

              <label className={styles.renameBoxField}>
                <span>Kode</span>
                <input
                  type="text"
                  name="code"
                  value={form.code}
                  onChange={handleChange}
                  minLength={2}
                  maxLength={50}
                  disabled={isSubmitting}
                />
              </label>

              <label className={styles.renameBoxField}>
                <span>Tipe lokasi</span>
                <select name="type" value={form.type} onChange={handleChange} disabled={isSubmitting}>
                  <option value="office">Kantor</option>
                  <option value="factory">Pabrik</option>
                  <option value="other">Lainnya</option>
                </select>
              </label>

              <label className={styles.renameBoxField}>
                <span>Telepon</span>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="021-xxxxxxx"
                  maxLength={30}
                  disabled={isSubmitting}
                />
              </label>

              <label className={styles.renameBoxField}>
                <span>Tipe alur</span>
                <select
                  name="location_flow_type"
                  value={form.location_flow_type}
                  onChange={handleChange}
                  disabled={isSubmitting}
                >
                  <option value="standard">Standard</option>
                  <option value="pic_less">Tanpa PIC</option>
                </select>
              </label>

              <label className={styles.renameBoxField}>
                <span>Mode pickup</span>
                <select
                  name="pickup_assignment_mode"
                  value={form.pickup_assignment_mode}
                  onChange={handleChange}
                  disabled={isSubmitting}
                >
                  <option value="pic_assigned">Ditugaskan PIC</option>
                  <option value="driver_self_service">Mandiri oleh driver</option>
                </select>
              </label>

              <label className={`${styles.renameBoxField} ${styles.picLocationAddressField}`}>
                <span>Alamat</span>
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  rows={3}
                  minLength={5}
                  placeholder="Alamat lengkap lokasi"
                  disabled={isSubmitting}
                />
              </label>
            </div>
          )}
        </div>

        <footer className={styles.modalFooter}>
          <button type="button" className={styles.secondaryButton} onClick={onClose} disabled={isSubmitting}>
            Batal
          </button>
          <button
            type="submit"
            className={styles.primaryButton}
            disabled={isLoading || isSubmitting || Boolean(errorMessage) || !location || !form.name.trim()}
          >
            <Save size={16} /> {isSubmitting ? "Menyimpan..." : "Simpan Lokasi"}
          </button>
        </footer>
      </form>
    </ModalShell>
  );
}

export function ChangeBoxDestinationModal({
  box,
  locations = [],
  isLocationsLoading = false,
  locationsError = "",
  isSubmitting,
  onRefreshLocations,
  onClose,
  onSave,
}) {
  const currentDestinationId = box.destinationLocationId || "";
  const [destinationLocationId, setDestinationLocationId] = useState("");
  const canSubmit =
    Boolean(destinationLocationId) &&
    destinationLocationId !== currentDestinationId &&
    !isLocationsLoading &&
    !locationsError &&
    !isSubmitting;

  function handleSubmit(event) {
    event.preventDefault();
    if (canSubmit) onSave(destinationLocationId);
  }

  return (
    <ModalShell onClose={onClose} maxWidth={500} titleId="change-box-destination-title">
      <ModalHeader icon={MapPin} title="Ubah Tujuan Box" onClose={onClose} titleId="change-box-destination-title" />

      <form onSubmit={handleSubmit}>
        <div className={`${styles.modalBody} ${styles.createBoxFields}`}>
          <div className={styles.currentDestinationField}>
            <span>Tujuan saat ini</span>
            <div>
              <MapPin size={16} />
              <strong>{getDestinationLabel(box.destination, box.destinationCode)}</strong>
            </div>
          </div>

          <label className={styles.renameBoxField}>
            <span>Tujuan baru</span>
            <LocationSearchSelect
              locations={locations}
              value={destinationLocationId}
              onChange={setDestinationLocationId}
              disabled={isSubmitting || isLocationsLoading}
              disabledOptionId={currentDestinationId}
              placeholder={isLocationsLoading ? "Memuat lokasi..." : "Cari lokasi tujuan..."}
            />
            {locationsError ? (
              <span className={styles.createBoxLocationError}>
                <AlertTriangle size={14} /> {locationsError}
                <button type="button" onClick={onRefreshLocations}>
                  Muat ulang
                </button>
              </span>
            ) : (
              <small className={styles.modalInfoHint}>
                <Info size={14} /> Tujuan tidak dapat diubah setelah driver ditugaskan
              </small>
            )}
          </label>
        </div>

        <footer className={styles.modalFooter}>
          <button type="button" className={styles.secondaryButton} onClick={onClose} disabled={isSubmitting}>
            Batal
          </button>
          <button type="submit" className={styles.primaryButton} disabled={!canSubmit}>
            <Save size={16} /> {isSubmitting ? "Menyimpan..." : "Simpan Tujuan"}
          </button>
        </footer>
      </form>
    </ModalShell>
  );
}

export function CreateBoxModal({
  locations = [],
  isLocationsLoading = false,
  locationsError = "",
  requireDestination = false,
  isSubmitting,
  onRefreshLocations,
  onClose,
  onCreate,
}) {
  const [name, setName] = useState("");
  const [destinationLocationId, setDestinationLocationId] = useState("");
  const normalizedName = name.trim();
  const canSubmit =
    !isSubmitting && !isLocationsLoading && !locationsError && (!requireDestination || Boolean(destinationLocationId));

  function handleSubmit(event) {
    event.preventDefault();
    if (!canSubmit) return;
    onCreate({
      name: normalizedName || null,
      destinationLocationId: destinationLocationId || null,
    });
  }

  return (
    <ModalShell onClose={onClose} maxWidth={500} titleId="create-box-title">
      <ModalHeader icon={Box} title="Buat Box Baru" onClose={onClose} titleId="create-box-title" />

      <form onSubmit={handleSubmit}>
        <div className={`${styles.modalBody} ${styles.createBoxFields}`}>
          <label className={styles.renameBoxField}>
            <span>
              Nama box <small>(opsional)</small>
            </span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Contoh: Box Operasional Pagi"
              maxLength={120}
              autoFocus
              disabled={isSubmitting}
            />
            <small className={styles.modalInfoHint}>
              <Info size={14} />
              Anda dapat melewati ini, dan nama akan dibuat sistem secara otomatis
            </small>
          </label>

          {requireDestination && (
            <label className={styles.renameBoxField}>
              <span>Tujuan box</span>
              <LocationSearchSelect
                locations={locations}
                value={destinationLocationId}
                onChange={setDestinationLocationId}
                disabled={isSubmitting || isLocationsLoading}
                placeholder={isLocationsLoading ? "Memuat lokasi..." : "Cari lokasi tujuan..."}
              />
              {locationsError ? (
                <span className={styles.createBoxLocationError}>
                  <AlertTriangle size={14} /> {locationsError}
                  <button type="button" onClick={onRefreshLocations}>
                    Muat ulang
                  </button>
                </span>
              ) : (
                <small className={styles.modalInfoHint}>
                  <MapPin size={14} />
                  Tujuan ini akan digunakan saat box ditugaskan kepada driver
                </small>
              )}
            </label>
          )}
        </div>

        <footer className={styles.modalFooter}>
          <button type="button" className={styles.secondaryButton} onClick={onClose} disabled={isSubmitting}>
            Batal
          </button>
          <button type="submit" className={styles.primaryButton} disabled={!canSubmit}>
            <PackageCheck size={16} /> {isSubmitting ? "Membuat..." : "Buat Box"}
          </button>
        </footer>
      </form>
    </ModalShell>
  );
}

export function BoxQrModal({ box, onClose }) {
  const { qrDataUrl, isGenerating, error } = useQrCode(box?.code);

  return (
    <ModalShell onClose={onClose} maxWidth={520} titleId="box-qr-title">
      <ModalHeader icon={QrCode} title="QR Code Box" onClose={onClose} titleId="box-qr-title" />

      <div className={styles.modalBody}>
        <div className={styles.boxQrPreview}>
          {qrDataUrl ? (
            <img src={qrDataUrl} alt={`QR Code ${box.code}`} />
          ) : (
            <div>
              <QrCode size={72} />
              <span>{isGenerating ? "Membuat QR Code..." : error || "Kode box tidak tersedia"}</span>
            </div>
          )}
        </div>
        <div className={styles.boxQrDetails}>
          <div>
            <span>Nama box</span>
            <strong>{getBoxDisplayName(box)}</strong>
          </div>
          <div>
            <span>Kode box</span>
            <strong>{box.code}</strong>
          </div>
        </div>
      </div>

      <footer className={styles.modalFooter}>
        <button type="button" className={styles.primaryButton} onClick={onClose}>
          Tutup
        </button>
      </footer>
    </ModalShell>
  );
}

export function ConfirmEmptyBoxModal({ box, shipmentCount, isSubmitting, onClose, onConfirm, onViewShipments }) {
  const [reason, setReason] = useState("Dikosongkan oleh PIC dari halaman Kelola Box.");

  return (
    <ModalShell onClose={onClose} maxWidth={520} titleId="empty-box-title">
      <ModalHeader
        icon={PackageCheck}
        title="Kosongkan Box"
        description="Semua shipment aktif akan dikeluarkan dari box ini."
        onClose={onClose}
        titleId="empty-box-title"
      />
      <div className={styles.modalBody}>
        <button type="button" className={styles.boxActionLink} onClick={() => onViewShipments(box)}>
          Lihat daftar shipment
        </button>
        <div className={styles.boxActionTarget}>
          <span>{box.code}</span>
          <strong>{shipmentCount} shipment aktif</strong>
        </div>
        <label className={styles.boxActionReason}>
          <span>Alasan</span>
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={500}
            disabled={isSubmitting}
          />
        </label>
      </div>
      <footer className={styles.modalFooter}>
        <button type="button" className={styles.secondaryButton} onClick={onClose} disabled={isSubmitting}>
          Batal
        </button>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => onConfirm(reason.trim())}
          disabled={isSubmitting || reason.trim().length < 3}
        >
          <PackageCheck size={16} /> {isSubmitting ? "Mengosongkan..." : "Kosongkan"}
        </button>
      </footer>
    </ModalShell>
  );
}

export function ConfirmBoxStatusModal({ box, isSubmitting, onClose, onConfirm }) {
  const isLocked = box.status === "locked";

  return (
    <ModalShell onClose={onClose} maxWidth={500} titleId="box-status-title">
      <ModalHeader
        icon={isLocked ? Unlock : LockKeyhole}
        title={isLocked ? "Buka Box" : "Kunci Box"}
        description={
          isLocked ? "Box dapat menerima shipment kembali setelah dibuka." : "Box yang dikunci siap dijemput driver."
        }
        onClose={onClose}
        titleId="box-status-title"
      />
      <div className={styles.modalBody}>
        <div className={styles.boxActionTarget}>
          <span>{getBoxDisplayName(box)}</span>
          <strong>{box.code}</strong>
        </div>
      </div>
      <footer className={styles.modalFooter}>
        <button type="button" className={styles.secondaryButton} onClick={onClose} disabled={isSubmitting}>
          Batal
        </button>
        <button type="button" className={styles.primaryButton} onClick={onConfirm} disabled={isSubmitting}>
          {isLocked ? <Unlock size={16} /> : <LockKeyhole size={16} />}
          {isSubmitting ? "Memproses..." : isLocked ? "Buka Box" : "Kunci Box"}
        </button>
      </footer>
    </ModalShell>
  );
}

export function ConfirmCancelAssignmentModal({ box, isSubmitting, onClose, onConfirm }) {
  return (
    <ModalShell onClose={onClose} maxWidth={500} titleId="cancel-assignment-title">
      <ModalHeader
        icon={UserRoundCheck}
        title="Batalkan penugasan"
        description="Box tetap terkunci dan dapat ditugaskan kembali setelah pembatalan."
        onClose={onClose}
        titleId="cancel-assignment-title"
      />
      <div className={styles.modalBody}>
        <div className={styles.boxActionTarget}>
          <span>{box.code}</span>
          <strong>Driver: {box.driverName}</strong>
        </div>
      </div>
      <footer className={styles.modalFooter}>
        <button type="button" className={styles.secondaryButton} onClick={onClose} disabled={isSubmitting}>
          Kembali
        </button>
        <button type="button" className={styles.dangerButton} onClick={onConfirm} disabled={isSubmitting}>
          <X size={16} /> {isSubmitting ? "Membatalkan..." : "Batalkan penugasan"}
        </button>
      </footer>
    </ModalShell>
  );
}

export function ConfirmDeleteBoxModal({ box, isSubmitting, onClose, onConfirm }) {
  return (
    <ModalShell onClose={onClose} maxWidth={500} titleId="delete-box-title">
      <ModalHeader
        icon={Trash2}
        title="Hapus Box"
        description="Box yang dihapus tidak dapat dikembalikan."
        onClose={onClose}
        titleId="delete-box-title"
      />
      <div className={styles.modalBody}>
        <div className={styles.boxDeleteWarning}>
          <AlertTriangle size={18} />
          <span>
            Hapus <strong>{getBoxDisplayName(box)}</strong> ({box.code})?
          </span>
        </div>
      </div>
      <footer className={styles.modalFooter}>
        <button type="button" className={styles.secondaryButton} onClick={onClose} disabled={isSubmitting}>
          Batal
        </button>
        <button type="button" className={styles.dangerButton} onClick={onConfirm} disabled={isSubmitting}>
          <Trash2 size={16} /> {isSubmitting ? "Menghapus..." : "Hapus Box"}
        </button>
      </footer>
    </ModalShell>
  );
}

export function LockBoxesBeforeLeaveModal({
  boxes,
  snoozeChecked,
  isLocking,
  onSnoozeChange,
  onStay,
  onLeave,
  onLockAndLeave,
}) {
  const boxCount = boxes.length;

  return (
    <ModalShell onClose={onStay} maxWidth={560} titleId="lock-boxes-before-leave-title">
      <ModalHeader
        icon={AlertTriangle}
        eyebrow="PENGINGAT BOX"
        title="Kunci box sebelum pergi?"
        description={`${boxCount} box masih terbuka dan berisi shipment.`}
        onClose={onStay}
        titleId="lock-boxes-before-leave-title"
      />

      <div className={styles.modalBody}>
        <div className={styles.leaveReminderSummary}>
          <LockKeyhole size={19} />
          <div>
            <strong>{boxCount === 1 ? boxes[0].code : `${boxCount} box belum dikunci`}</strong>
            <span>
              {boxCount === 1
                ? "Box perlu dikunci agar siap diproses untuk pickup."
                : boxes
                    .slice(0, 3)
                    .map((box) => box.code)
                    .join(", ")}
              {boxCount > 3 ? ` dan ${boxCount - 3} lainnya` : ""}
            </span>
          </div>
        </div>

        <p className={styles.leaveReminderMessage}>
          Anda tetap dapat meninggalkan halaman tanpa mengunci box. Pastikan box tidak terlupa agar proses pickup tidak
          tertunda.
        </p>

        <label className={styles.leaveReminderSnooze}>
          <input
            type="checkbox"
            checked={snoozeChecked}
            onChange={(event) => onSnoozeChange(event.target.checked)}
            disabled={isLocking}
          />
          <span>
            <strong>Jangan ingatkan lagi hari ini</strong>
            <small>Pengingat akan aktif kembali besok.</small>
          </span>
        </label>
      </div>

      <footer className={`${styles.modalFooter} ${styles.leaveReminderFooter}`}>
        <button type="button" className={styles.secondaryButton} onClick={onStay} disabled={isLocking}>
          Tetap di halaman
        </button>
        <button type="button" className={styles.leaveAnywayButton} onClick={onLeave} disabled={isLocking}>
          Tinggalkan saja
        </button>
        <button type="button" className={styles.primaryButton} onClick={onLockAndLeave} disabled={isLocking}>
          {isLocking ? <LoaderCircle size={16} className="spin" /> : <LockKeyhole size={16} />}
          {isLocking ? "Mengunci..." : "Kunci & tinggalkan"}
        </button>
      </footer>
    </ModalShell>
  );
}

export function BoxShipmentListModal({
  box,
  isLoading = false,
  errorMessage = "",
  removingShipmentId = "",
  onClose,
  onViewDetail,
  onLockBox,
  onRemoveShipment,
}) {
  const shipments = box?.shipments || [];
  const destination = getDestinationLabel(box.destination, box.destinationCode);
  const canLockBox = box.status === "open" && typeof onLockBox === "function";
  const hasDriver = Boolean(
    box.driverTripId && box.driverId && box.driverName && box.driverName !== "Driver belum tersedia",
  );

  return (
    <ModalShell onClose={onClose} maxWidth={720} titleId="box-shipment-list-title">
      <ModalHeader
        icon={ListChecks}
        eyebrow=""
        title="DAFTAR PENGIRIMAN"
        onClose={onClose}
        titleId="box-shipment-list-title"
      />

      <div className={styles.modalBody}>
        <section className={styles.boxShipmentOverview}>
          <div className={styles.boxShipmentOverviewIdentity}>
            <strong>{getBoxDisplayName(box)}</strong>
            <span>{box.code}</span>
          </div>
          <div className={styles.boxShipmentOverviewMeta}>
            <span>
              <MapPin size={14} /> {destination}
            </span>
            <strong>{isLoading ? box.shipmentCount : shipments.length} kiriman</strong>
          </div>
          {hasDriver && (
            <div className={styles.boxShipmentDriverInfo} data-status={box.status}>
              <UserRoundCheck size={16} />
              <span>Driver{box.driverLocationCode ? ` ${box.driverLocationCode}` : ""}:</span>
              <strong>{box.driverName}</strong>
              {box.driverEmployeeId && <small>{box.driverEmployeeId}</small>}
            </div>
          )}
        </section>

        <div className={styles.boxShipmentDeck}>
          {isLoading && (
            <div className={styles.boxShipmentModalEmpty}>
              <LoaderCircle size={24} className="spin" />
              <span>Memuat daftar pengiriman...</span>
            </div>
          )}

          {!isLoading && errorMessage && (
            <div className={styles.boxShipmentModalEmpty}>
              <AlertTriangle size={24} />
              <span>{errorMessage}</span>
            </div>
          )}

          {!isLoading &&
            !errorMessage &&
            shipments.map((shipment) => {
              return (
                <article
                  key={shipment.id || shipment.code}
                  className={`${styles.boxShipmentDeckCard} ${!onRemoveShipment ? styles.boxShipmentDeckCardReadOnly : ""}`}
                >
                  {onRemoveShipment && (
                    <button
                      type="button"
                      className={styles.boxShipmentRemoveButton}
                      onClick={() => onRemoveShipment(shipment)}
                      disabled={Boolean(removingShipmentId)}
                      title={`Keluarkan ${shipment.code} dari box`}
                      aria-label={`Keluarkan ${shipment.code} dari box`}
                    >
                      {removingShipmentId === shipment.id ? (
                        <LoaderCircle size={13} className="spin" />
                      ) : (
                        <X size={13} />
                      )}
                    </button>
                  )}
                  <span className={styles.boxShipmentCategoryBadge}>
                    {getShipmentTypeLabel(
                      shipment.type || shipment.shipment_type || shipment.shipment_category || shipment.category,
                    )}
                  </span>
                  <div className={styles.boxShipmentDeckCenter}>
                    <strong>{shipment.code}</strong>
                    <div className={styles.boxShipmentRouteLine}>
                      <MoveUpRight size={14} />
                      <span>{shipment.destination || destination}</span>
                    </div>
                  </div>
                  <div className={styles.boxShipmentPeopleBadge}>
                    <div>
                      <span className={styles.boxShipmentPersonLabel}>Dari</span>
                      <strong className={styles.boxShipmentSenderBadge}>{shortenPersonName(shipment.sender)}</strong>
                    </div>
                    <div>
                      <span className={styles.boxShipmentPersonLabel}>Ke</span>
                      <strong className={styles.boxShipmentRecipientBadge}>
                        {shortenPersonName(shipment.recipient)}
                      </strong>
                    </div>
                  </div>
                </article>
              );
            })}

          {!isLoading && !errorMessage && shipments.length === 0 && (
            <div className={styles.boxShipmentModalEmpty}>
              <ListChecks size={25} />
              <span>Belum ada shipment di dalam box ini.</span>
            </div>
          )}
        </div>
      </div>

      <footer className={styles.modalFooter}>
        <button type="button" className={styles.secondaryButton} onClick={onClose}>
          Tutup
        </button>
        {canLockBox && (
          <button type="button" className={styles.lockBoxButton} onClick={() => onLockBox(box)}>
            <LockKeyhole size={16} /> Kunci Box
          </button>
        )}
        <button type="button" className={styles.primaryButton} onClick={() => onViewDetail(box)}>
          Lihat Detail Box
        </button>
      </footer>
    </ModalShell>
  );
}

export function ConfirmUnloadIncomingBoxModal({
  box,
  shipments,
  isLoading,
  errorMessage,
  isSubmitting,
  onRefresh,
  onClose,
  onConfirm,
}) {
  const displayedShipmentCount = isLoading ? box.shipmentCount : shipments.length;

  return (
    <ModalShell onClose={onClose} maxWidth={640} titleId="unload-incoming-box-title">
      <ModalHeader
        icon={PackageCheck}
        eyebrow="KONFIRMASI SHIPMENT"
        title="Keluarkan shipment"
        description={`Pastikan semua kiriman dalam ${box.code} tercantum di bawah ini.`}
        onClose={onClose}
        titleId="unload-incoming-box-title"
      />

      <div className={styles.modalBody}>
        <div className={`${styles.boxActionTarget} ${styles.incomingUnloadTarget}`}>
          <span>{getBoxDisplayName(box)}</span>
          <strong>{displayedShipmentCount} shipment siap dikeluarkan</strong>
        </div>

        {box.destination && !["Tujuan belum ditentukan", "Lokasi tujuan"].includes(box.destination) && (
          <div className={styles.boxShipmentDestination}>
            <MapPin size={16} />
            <div>
              <span>TUJUAN BOX</span>
              <strong>{box.destination}</strong>
            </div>
          </div>
        )}

        {isLoading && (
          <div className={styles.driverAssignmentState}>
            <LoaderCircle size={20} className="spin" /> Memuat daftar shipment...
          </div>
        )}

        {!isLoading && errorMessage && (
          <div className={styles.driverAssignmentState}>
            <AlertTriangle size={20} />
            <span>{errorMessage}</span>
            <button type="button" onClick={onRefresh} disabled={isSubmitting}>
              <RefreshCcw size={14} /> Muat ulang
            </button>
          </div>
        )}

        {!isLoading && !errorMessage && (
          <div className={styles.boxShipmentModalList}>
            {shipments.map((shipment, index) => (
              <article key={shipment.id || shipment.code}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <strong>{shipment.code}</strong>
                  <small>
                    {shipment.recipient} · {shipment.destination}
                  </small>
                </div>
                <PackageCheck size={16} />
              </article>
            ))}

            {shipments.length === 0 && (
              <div className={styles.boxShipmentModalEmpty}>
                <ListChecks size={25} />
                <span>Tidak ada shipment aktif yang tersisa di dalam box ini.</span>
              </div>
            )}
          </div>
        )}

        {!isLoading && !errorMessage && (
          <div className={styles.incomingUnloadHint}>
            <Info size={16} />
            <span>Setelah diproses, seluruh shipment berpindah ke lokasi Anda dan trip akan diselesaikan.</span>
          </div>
        )}
      </div>

      <footer className={styles.modalFooter}>
        <button type="button" className={styles.secondaryButton} onClick={onClose} disabled={isSubmitting}>
          Batal
        </button>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={onConfirm}
          disabled={isLoading || Boolean(errorMessage) || isSubmitting}
        >
          {isSubmitting ? <LoaderCircle size={16} className="spin" /> : <PackageCheck size={16} />}
          {isSubmitting ? "Mengeluarkan..." : "Keluarkan sekarang"}
        </button>
      </footer>
    </ModalShell>
  );
}
