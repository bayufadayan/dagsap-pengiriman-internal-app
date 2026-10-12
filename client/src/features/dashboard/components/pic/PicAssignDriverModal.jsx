import "./PicModal.css";
import "./PicAssignDriverModal.css";

import clsx from "clsx";
import { Box, CircleAlert, LoaderCircle, MapPin, Search, UserPlus, Users, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";

import { getLocations } from "@/features/locations/api/locationApi";
import { getUsers } from "@/features/users/api/userApi";
import getInitials from "@/utils/getInitials";

import getDriverLocation from "../../helper/getLocation";
import PicSelectKenekModal from "./PicSelectKenekModal";

export default function PicAssignDriverModal({ box, monitoredDrivers = [], onClose, onSubmit }) {
  const [isKenekModalOpen, setIsKenekModalOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [locationId, setLocationId] = useState("");
  const [locations, setLocations] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [selectedKenek, setSelectedKenek] = useState(null);
  const [isLoadingLocations, setIsLoadingLocations] = useState(true);
  const [isLoadingDrivers, setIsLoadingDrivers] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const trimmedQuery = query.trim();

  useEffect(() => {
    document.documentElement.classList.add("pic-modal-scroll-lock");

    return () => {
      document.documentElement.classList.remove("pic-modal-scroll-lock");
    };
  }, []);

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
          setLoadError("Daftar driver gagal dimuat. Coba lagi.");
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

  function handleDriverSelect(driver) {
    setSelectedDriver(driver);

    if (String(driver.id) === String(selectedKenek?.id)) {
      setSelectedKenek(null);
    }
  }

  async function handleSubmit() {
    if (!selectedDriver || !box.destination_location?.id || isSubmitting) {
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError("");
      await onSubmit({
        boxId: box.id,
        driverId: selectedDriver.id,
        kenekId: selectedKenek?.id ?? null,
        toLocationId: box.destination_location.id,
      });
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ?? error.message ?? "Driver gagal ditugaskan. Coba lagi.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Modal
        show
        centered
        scrollable
        size="xl"
        backdrop={isSubmitting ? "static" : true}
        keyboard={!isSubmitting}
        onHide={onClose}
        className="pic-modal pic-assign-driver-modal"
        aria-labelledby="pic-assign-driver-title"
      >
        <Modal.Header closeButton={!isSubmitting} closeLabel="Tutup pilih driver">
          <span className="pic-assign-driver-modal__header-icon" aria-hidden="true">
            <UserPlus size={22} />
          </span>
          <div>
            <Modal.Title id="pic-assign-driver-title">Pilih driver</Modal.Title>
            <p>Pilih driver yang akan bertanggung jawab membawa box ini.</p>
          </div>
        </Modal.Header>

        <Modal.Body>
          <section className="pic-assign-driver-modal__box" aria-label="Box yang ditugaskan">
            <span aria-hidden="true">
              <Box size={20} />
            </span>
            <div>
              <strong>{box.name || "Box belum diberi nama"}</strong>
              <small>
                {box.code} · {box.shipment_count ?? 0} shipment · Tujuan{" "}
                {box.destination_location?.name ?? "belum ditentukan"}
              </small>
            </div>
          </section>

          <div className="pic-assign-driver-modal__toolbar">
            <label className="pic-assign-driver-modal__search">
              <span className="visually-hidden">Cari driver</span>
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                value={query}
                placeholder="Cari nama atau NIK..."
                disabled={isSubmitting}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>

            <label className="pic-assign-driver-modal__location">
              <span>Lokasi</span>
              <select
                value={locationId}
                disabled={isLoadingLocations || isSubmitting}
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
              <strong>Daftar driver tidak dapat dimuat</strong>
              <span>{loadError}</span>
            </div>
          ) : isLoadingDrivers ? (
            <div className="pic-assign-driver-modal__state" role="status" aria-live="polite">
              <LoaderCircle
                className="pic-assign-driver-modal__spinner"
                size={22}
                aria-hidden="true"
              />
              <strong>Memuat daftar driver</strong>
              <span>Mohon tunggu sebentar.</span>
            </div>
          ) : drivers.length > 0 ? (
            <div
              className="pic-assign-driver-modal__grid"
              role="listbox"
              aria-label="Daftar driver"
            >
              {drivers.map((driver) => {
                const isSelected = String(driver.id) === String(selectedDriver?.id);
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
                    })}
                    disabled={isSubmitting}
                    onClick={() => handleDriverSelect(driver)}
                  >
                    <span className="pic-assign-driver-modal__badges">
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
              <strong>Driver tidak ditemukan</strong>
              <span>Ubah kata kunci atau pilih lokasi lain.</span>
            </div>
          )}

          {submitError && (
            <p className="pic-assign-driver-modal__submit-error" role="alert">
              {submitError}
            </p>
          )}
        </Modal.Body>

        <Modal.Footer>
          <div className="pic-assign-driver-modal__kenek-action">
            <button
              type="button"
              className="pic-assign-driver-modal__secondary"
              disabled={!selectedDriver || isSubmitting}
              onClick={() => setIsKenekModalOpen(true)}
            >
              {selectedKenek ? "Ganti kenek" : "Pilih kenek"}
            </button>
            {selectedKenek && (
              <span>
                <strong>{selectedKenek.name}</strong>
                <button
                  type="button"
                  aria-label={"Hapus kenek " + selectedKenek.name}
                  disabled={isSubmitting}
                  onClick={() => setSelectedKenek(null)}
                >
                  <X size={15} aria-hidden="true" />
                </button>
              </span>
            )}
          </div>
          <button
            type="button"
            className="pic-assign-driver-modal__secondary"
            disabled={isSubmitting}
            onClick={onClose}
          >
            Batal
          </button>
          <button
            type="button"
            className="pic-assign-driver-modal__primary"
            disabled={!selectedDriver || !box.destination_location?.id || isSubmitting}
            aria-busy={isSubmitting}
            onClick={handleSubmit}
          >
            <UserPlus size={17} aria-hidden="true" />
            {isSubmitting ? "Menugaskan..." : "Konfirmasi driver"}
          </button>
        </Modal.Footer>
      </Modal>

      {isKenekModalOpen && (
        <PicSelectKenekModal
          selectedDriver={selectedDriver}
          selectedKenek={selectedKenek}
          monitoredDrivers={monitoredDrivers}
          onClose={() => setIsKenekModalOpen(false)}
          onConfirm={(kenek) => {
            setSelectedKenek(kenek);
            setIsKenekModalOpen(false);
          }}
        />
      )}
    </>
  );
}
