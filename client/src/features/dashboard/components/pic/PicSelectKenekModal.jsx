import "./PicModal.css";
import "./PicAssignDriverModal.css";

import clsx from "clsx";
import { CircleAlert, LoaderCircle, MapPin, Search, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";

import { getLocations } from "@/features/locations/api/locationApi";
import { getUsers } from "@/features/users/api/userApi";
import getInitials from "@/utils/getInitials";

import getDriverLocation from "../../helper/getLocation";

export default function PicSelectKenekModal({
  selectedDriver,
  selectedKenek,
  monitoredDrivers = [],
  onClose,
  onConfirm,
}) {
  const [query, setQuery] = useState("");
  const [locationId, setLocationId] = useState("");
  const [locations, setLocations] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [candidate, setCandidate] = useState(selectedKenek);
  const [isLoadingLocations, setIsLoadingLocations] = useState(true);
  const [isLoadingDrivers, setIsLoadingDrivers] = useState(true);
  const [loadError, setLoadError] = useState("");
  const trimmedQuery = query.trim();

  const monitoredDriverStatus = useMemo(
    () =>
      new Map(
        monitoredDrivers.map((driver) => [
          String(driver.id),
          driver.status ?? (driver.active_trip_count > 0 ? "busy" : "available"),
        ]),
      ),
    [monitoredDrivers],
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadLocations() {
      try {
        setIsLoadingLocations(true);
        const data = await getLocations("", "name", "asc", {
          signal: controller.signal,
          params: {
            is_active: true,
            limit: 100,
          },
        });

        if (!controller.signal.aborted) {
          setLocations(data.rows ?? []);
        }
      } catch {
        if (!controller.signal.aborted) {
          setLoadError("Daftar lokasi gagal dimuat.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingLocations(false);
        }
      }
    }

    loadLocations();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      try {
        setIsLoadingDrivers(true);
        setLoadError("");

        const data = await getUsers({
          query: trimmedQuery,
          locationId: locationId || undefined,
          hasRole: "driver",
          options: {
            signal: controller.signal,
            params: {
              limit: 100,
            },
          },
        });

        if (!controller.signal.aborted) {
          setDrivers(data.rows ?? []);
        }
      } catch {
        if (!controller.signal.aborted) {
          setDrivers([]);
          setLoadError("Daftar calon kenek gagal dimuat. Coba lagi.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingDrivers(false);
        }
      }
    }, 300);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [locationId, trimmedQuery]);

  function isDriverBusy(driver) {
    return (
      driver.status === "busy" ||
      Number(driver.active_trip_count) > 0 ||
      monitoredDriverStatus.get(String(driver.id)) === "busy"
    );
  }

  return (
    <Modal
      show
      centered
      scrollable
      backdropClassName="pic-select-kenek-modal__backdrop"
      className="pic-modal pic-assign-driver-modal pic-select-kenek-modal"
      aria-labelledby="pic-select-kenek-title"
      onHide={onClose}
    >
      <Modal.Header closeButton closeLabel="Tutup pilih kenek">
        <span className="pic-assign-driver-modal__header-icon" aria-hidden="true">
          <Users size={22} />
        </span>
        <div>
          <Modal.Title id="pic-select-kenek-title">Pilih kenek</Modal.Title>
          <p>Pilih kenek yang akan mendampingi driver. Bagian ini bersifat opsional.</p>
        </div>
      </Modal.Header>

      <Modal.Body>
        <div className="pic-assign-driver-modal__toolbar">
          <label className="pic-assign-driver-modal__search">
            <span className="visually-hidden">Cari calon kenek</span>
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={query}
              placeholder="Cari nama atau NIK..."
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>

          <label className="pic-assign-driver-modal__location">
            <span>Lokasi</span>
            <select
              value={locationId}
              disabled={isLoadingLocations}
              onChange={(event) => setLocationId(event.target.value)}
            >
              <option value="">Semua lokasi</option>
              {locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {loadError ? (
          <div
            className="pic-assign-driver-modal__state pic-assign-driver-modal__state--error"
            role="alert"
          >
            <CircleAlert size={22} aria-hidden="true" />
            <strong>Daftar calon kenek tidak dapat dimuat</strong>
            <span>{loadError}</span>
          </div>
        ) : isLoadingDrivers ? (
          <div className="pic-assign-driver-modal__state" role="status" aria-live="polite">
            <LoaderCircle
              className="pic-assign-driver-modal__spinner"
              size={22}
              aria-hidden="true"
            />
            <strong>Memuat calon kenek</strong>
            <span>Mohon tunggu sebentar.</span>
          </div>
        ) : drivers.length > 0 ? (
          <div
            className="pic-assign-driver-modal__grid"
            role="listbox"
            aria-label="Daftar calon kenek"
          >
            {drivers.map((driver) => {
              const isPrimaryDriver = String(driver.id) === String(selectedDriver?.id);
              const isSelected = String(driver.id) === String(candidate?.id);
              const isBusy = isDriverBusy(driver);
              const driverLocation = getDriverLocation(driver, locations);

              return (
                <button
                  key={driver.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={clsx("pic-assign-driver-modal__driver", {
                    "is-selected": isSelected,
                    "is-primary-driver": isPrimaryDriver,
                  })}
                  disabled={isPrimaryDriver}
                  onClick={() => setCandidate(driver)}
                >
                  <span className="pic-assign-driver-modal__badges">
                    {isPrimaryDriver && <span>Driver utama</span>}
                    {isBusy && <span className="is-busy">Sedang bertugas</span>}
                  </span>
                  <span className="pic-assign-driver-modal__avatar" aria-hidden="true">
                    {getInitials(driver.name)}
                  </span>
                  <strong>{driver.name}</strong>
                  <span className="pic-assign-driver-modal__employee-id">
                    {driver.employee_id || "NIK belum tersedia"}
                  </span>
                  <small>
                    <MapPin size={13} aria-hidden="true" />
                    {driverLocation?.name ?? "Lokasi belum ditentukan"}
                  </small>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="pic-assign-driver-modal__state" role="status">
            <Users size={22} aria-hidden="true" />
            <strong>Calon kenek tidak ditemukan</strong>
            <span>Ubah kata kunci atau pilih lokasi lain.</span>
          </div>
        )}
      </Modal.Body>

      <Modal.Footer>
        <span className="pic-assign-driver-modal__footer-spacer" />
        <button type="button" className="pic-assign-driver-modal__secondary" onClick={onClose}>
          Kembali
        </button>
        <button
          type="button"
          className="pic-assign-driver-modal__primary"
          disabled={!candidate}
          onClick={() => onConfirm(candidate)}
        >
          Gunakan kenek
        </button>
      </Modal.Footer>
    </Modal>
  );
}
