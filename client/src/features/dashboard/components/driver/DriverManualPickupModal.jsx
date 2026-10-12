import "./DriverPickupModal.css";

import { Box, CircleAlert, LoaderCircle, MapPin, PackageCheck, RefreshCw, Search, Truck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";

import MySearchSelectField from "@/components/ui/MySearchSelectField";

import { getManualPickupOptions } from "../../api/driverDashboardApi";

export default function DriverManualPickupModal({ initialBox, initialDestination, onContinue, onClose }) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [pickupLocationId, setPickupLocationId] = useState(initialBox?.location?.id ?? "");
  const [destinationId, setDestinationId] = useState(initialDestination?.id ?? "");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");

  useEffect(() => {
    const controller = new AbortController();

    async function loadOptions() {
      try {
        setIsLoading(true);
        setErrorMessage("");
        const result = await getManualPickupOptions({ signal: controller.signal });

        if (!controller.signal.aborted) {
          setData(result);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setErrorMessage(
            error.response?.data?.message ?? "Pilihan pickup manual gagal dimuat. Coba lagi.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadOptions();

    return () => controller.abort();
  }, [retryCount]);

  const locations = data?.locations ?? [];
  const destinations = data?.destinations ?? [];
  const destination = destinations.find((item) => item.id === destinationId) ?? null;
  const pickupLocations = [{ value: "", label: "Semua lokasi" }, ...locations.map((item) => ({
    value: item.id,
    label: item.code ? `${item.name} (${item.code})` : item.name,
  }))];
  const destinationOptions = destinations.map((item) => ({
    value: item.id,
    label: item.code ? `${item.name} (${item.code})` : item.name,
  }));
  const selectedPickupLocation = pickupLocations.find((item) => item.value === pickupLocationId);
  const selectedDestination = destinationOptions.find((item) => item.value === destinationId);
  const visibleBoxes = useMemo(() => {
    if (!destinationId) {
      return [];
    }

    const keyword = search.trim().toLowerCase();
    const boxes = (data?.boxes ?? []).filter((box) => {
      const matchesLocation = !pickupLocationId || box.location?.id === pickupLocationId;
      const matchesDestination =
        !box.destination_location || box.destination_location.id === destinationId;
      const matchesSearch =
        !keyword ||
        (box.name ?? "").toLowerCase().includes(keyword) ||
        (box.code ?? "").toLowerCase().includes(keyword) ||
        (box.location?.name ?? "").toLowerCase().includes(keyword);

      return matchesLocation && matchesDestination && matchesSearch;
    });

    boxes.sort((first, second) => {
      if (sortBy === "shipments") {
        return Number(second.shipment_count) - Number(first.shipment_count);
      }

      return (first.name || first.code).localeCompare(second.name || second.code, "id");
    });

    return boxes;
  }, [data, destinationId, pickupLocationId, search, sortBy]);

  return (
    <Modal show centered scrollable size="xl" className="driver-pickup-modal" onHide={onClose}>
      <Modal.Header closeButton closeLabel="Tutup pickup manual">
        <div>
          <Modal.Title>Pickup Manual</Modal.Title>
          <p>Pilih lokasi, tujuan perjalanan, lalu box yang akan dibawa.</p>
        </div>
      </Modal.Header>
      <Modal.Body>
        {isLoading ? (
          <div className="driver-pickup-modal__state" role="status">
            <LoaderCircle className="driver-pickup-modal__spinner" size={24} />
            <strong>Memuat pilihan pickup</strong>
            <span>Menyiapkan box dari semua lokasi aktif.</span>
          </div>
        ) : errorMessage ? (
          <div className="driver-pickup-modal__state driver-pickup-modal__state--error" role="alert">
            <CircleAlert size={24} />
            <strong>Tidak dapat memuat pickup manual</strong>
            <span>{errorMessage}</span>
            <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => setRetryCount((current) => current + 1)}>
              <RefreshCw size={16} /> Coba lagi
            </button>
          </div>
        ) : (
          <>
            <div className="driver-pickup-modal__filters">
              <MySearchSelectField
                label="Lokasi Pickup · Opsional"
                className="driver-pickup-modal__select"
                options={pickupLocations}
                value={selectedPickupLocation}
                onChange={(option) => setPickupLocationId(option?.value ?? "")}
                placeholder="Semua lokasi"
                menuPosition="fixed"
                maxMenuHeight={190}
              />
              <MySearchSelectField
                label="Tujuan Trip · Wajib"
                className="driver-pickup-modal__select"
                options={destinationOptions}
                value={selectedDestination ?? null}
                onChange={(option) => setDestinationId(option?.value ?? "")}
                placeholder="Cari lokasi tujuan..."
                menuPosition="fixed"
                maxMenuHeight={190}
              />
              <p>Box yang tujuannya sama atau belum ditentukan akan ditampilkan. Lokasi pickup boleh berbeda dari lokasi akun.</p>
            </div>

            {!destination ? (
              <div className="driver-pickup-modal__state driver-pickup-modal__state--hint">
                <MapPin size={24} />
                <strong>Pilih tujuan perjalanan terlebih dahulu</strong>
                <span>Daftar box tersedia setelah tujuan dipilih.</span>
              </div>
            ) : (
              <section className="driver-pickup-modal__box-section" aria-label="Pilihan box pickup manual">
                <header className="driver-pickup-modal__list-heading">
                  <div>
                    <h3>Box siap dijemput</h3>
                    <span>{visibleBoxes.length} box cocok · Tujuan {destination.name}</span>
                  </div>
                </header>
                <div className="driver-pickup-modal__tools">
                  <label className="driver-pickup-modal__search">
                    <Search size={17} aria-hidden="true" />
                    <input className="form-control form-control-sm" type="search" placeholder="Cari kode, nama, atau lokasi box..." value={search} onChange={(event) => setSearch(event.target.value)} />
                  </label>
                  <select className="form-select form-select-sm" value={sortBy} aria-label="Urutkan box" onChange={(event) => setSortBy(event.target.value)}>
                    <option value="name">Nama A–Z</option>
                    <option value="shipments">Kiriman terbanyak</option>
                  </select>
                </div>
                {visibleBoxes.length > 0 ? (
                  <div className="driver-pickup-modal__boxes">
                    {visibleBoxes.map((box) => (
                      <article className="driver-pickup-modal__box" key={box.id}>
                        <span className="driver-pickup-modal__box-icon" aria-hidden="true"><Box size={22} /></span>
                        <div className="driver-pickup-modal__box-content">
                          <strong>{box.name || box.code}</strong>
                          <span>{box.code}</span>
                          <small><MapPin size={13} /> {box.location?.name ?? "-"} · {box.destination_location?.name ?? "Tujuan belum ditentukan"}</small>
                          <span className="driver-pickup-modal__box-count"><PackageCheck size={13} /> {box.shipment_count} kiriman · {box.status === "open" ? "PIC-less" : "Standard"}</span>
                        </div>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => onContinue(box, destination)}
                          disabled={box.location?.id === destination.id}
                          title={box.location?.id === destination.id ? "Tujuan tidak boleh sama dengan lokasi asal" : undefined}
                        >
                          <Truck size={15} /> Periksa kiriman
                        </button>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="driver-pickup-modal__state driver-pickup-modal__state--hint">
                    <Box size={24} />
                    <strong>Tidak ada box yang sesuai</strong>
                    <span>Coba lokasi pickup lain atau ubah pencarian dan tujuan.</span>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </Modal.Body>
      <Modal.Footer>
        <button className="btn btn-outline-secondary btn-sm" type="button" onClick={onClose}>Tutup</button>
      </Modal.Footer>
    </Modal>
  );
}
