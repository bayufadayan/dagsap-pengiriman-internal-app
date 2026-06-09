import { useCallback } from "react";
import {
  ArrowRightLeft,
  FileText,
  Image as ImageIcon,
  MapPin,
  Package,
  Plus,
  Trash2,
  UserRound,
} from "lucide-react";

import SearchSelectField from "@/components/features/user/create-shipment/SearchSelectField";

import { searchLocationsApi, searchUsersApi } from "@/api/searchService";
import useCreateShipmentStore from "@/stores/createShipmentStore";

function getUserLocationId(user) {
  return (
    user?.default_location_id ||
    user?.defaultLocation?.id ||
    user?.office_location_id ||
    user?.location_id ||
    user?.location?.id ||
    ""
  );
}

function filterUsersByLocation(users, locationId) {
  if (!locationId) return users;

  const hasLocationField = users.some((user) => Boolean(getUserLocationId(user)));

  if (!hasLocationField) return users;

  return users.filter((user) => getUserLocationId(user) === locationId);
}

function getLocationOptionLabel(location) {
  return [location?.name, location?.code].filter(Boolean).join(" - ") || location?.name || "Lokasi";
}

function ItemTypeRadio({ value, checked, icon: Icon, label, onChange }) {
  return (
    <label
      className={`border rounded-4 p-3 d-flex align-items-center gap-2 h-100 ${
        checked ? "border-primary bg-primary-subtle text-primary" : "bg-white"
      }`}
      role="button"
    >
      <input
        type="radio"
        className="form-check-input mt-0"
        checked={checked}
        value={value}
        onChange={() => onChange(value)}
      />
      <Icon size={18} />
      <span className="small fw-bold">{label}</span>
    </label>
  );
}

export default function StepRoutes() {
  const {
    routes,
    addRoute,
    removeRoute,
    updateRoute,
    setRouteLocation,
    addRecipient,
    removeRecipient,
    updateRecipient,
    setRecipientUser,
    addItem,
    removeItem,
    updateItem,
  } = useCreateShipmentStore();

  const loadLocations = useCallback(async (query) => {
    const response = await searchLocationsApi(query);

    return (response.data || []).map((location) => ({
      value: location.id,
      label: getLocationOptionLabel(location),
      description: location.address || location.department || location.building || "Lokasi kantor",
      id: location.id,
      name: location.name,
      code: location.code,
      address: location.address,
      raw: location,
    }));
  }, []);

  const loadUsersByLocation = useCallback(async (query, locationId) => {
    const response = await searchUsersApi(query, { location_id: locationId });
    const users = filterUsersByLocation(response.data || [], locationId);

    return users.map((user) => ({
      value: user.id,
      label: user.fullname,
      description: [user.email, user.phone, user.position?.name].filter(Boolean).join(" • "),
      id: user.id,
      fullname: user.fullname,
      email: user.email,
      phone: user.phone,
      raw: user,
    }));
  }, []);

  return (
    <section className="animate__animated animate__fadeIn">
      <div className="d-flex flex-column flex-md-row justify-content-between gap-3 mb-4">
        <div>
          <h2 className="h4 fw-bold mb-2">Tambah Destinasi Pengiriman</h2>
          <p className="text-secondary mb-0">
            Pilih lokasi tujuan, penerima di lokasi tersebut, lalu masukkan barang untuk setiap
            penerima.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary rounded-4 fw-bold d-inline-flex align-items-center justify-content-center gap-2 px-4"
          onClick={addRoute}
        >
          <Plus size={18} />
          Tambah Destinasi
        </button>
      </div>

      <div className="alert alert-info small rounded-4 border-0 bg-info-subtle text-info-emphasis mb-4">
        Nama penerima sebaiknya dipilih setelah lokasi kantor ditentukan. Jika backend mengirim data
        lokasi user, daftar penerima otomatis dibatasi sesuai lokasi tersebut.
      </div>

      <div className="d-flex flex-column gap-4">
        {routes.length === 0 && (
          <div className="text-center p-5 border border-2 rounded-4 border-dashed bg-white text-secondary">
            <MapPin size={32} className="mb-2" />
            <div className="fw-bold text-dark mb-1">Belum ada destinasi</div>
            <div className="small">Klik tombol “Tambah Destinasi” untuk mulai membuat rute.</div>
          </div>
        )}

        {routes.map((route, routeIndex) => (
          <article
            key={route.temp_id || routeIndex}
            className="border rounded-4 bg-white p-3 p-lg-4"
          >
            <div className="d-flex justify-content-between align-items-start gap-3 mb-4">
              <div>
                <span className="badge bg-primary text-white px-3 py-2 rounded-pill fw-bold mb-2">
                  <MapPin size={14} className="me-1 mb-1" /> Destinasi {routeIndex + 1}
                </span>
                <h3 className="fs-6 fw-bold mb-0">
                  {route.location_name || "Lokasi belum dipilih"}
                </h3>
              </div>

              <button
                type="button"
                className="btn btn-sm btn-outline-danger border-0 d-flex align-items-center"
                onClick={() => removeRoute(routeIndex)}
              >
                <Trash2 size={16} className="me-1" />
                <span className="d-none d-sm-inline">Hapus</span>
              </button>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-12 col-lg-7">
                <SearchSelectField
                  label="Lokasi Kantor"
                  placeholder="Ketik nama/kode lokasi, contoh: Sentul"
                  valueLabel={route.location_name}
                  loadOptions={loadLocations}
                  onSelect={(selected) => setRouteLocation(routeIndex, selected)}
                  onClear={() => setRouteLocation(routeIndex, null)}
                  minQueryLength={1}
                  emptyText="Lokasi tidak ditemukan."
                />
              </div>

              <div className="col-12 col-lg-5">
                <label className="form-label fw-semibold small text-secondary">
                  Catatan Destinasi
                </label>
                <input
                  type="text"
                  className="form-control form-control-lg"
                  placeholder="Misal: Tujuan ke kantor Sentul"
                  value={route.notes || ""}
                  onChange={(event) => updateRoute(routeIndex, "notes", event.target.value)}
                />
                <div className="small text-secondary mt-1">Opsional untuk catatan umum lokasi.</div>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center gap-3 mb-3">
              <h4 className="fs-6 fw-bold mb-0">Penerima & Barang</h4>
              <button
                type="button"
                className="btn btn-outline-primary btn-sm rounded-3 fw-semibold"
                onClick={() => addRecipient(routeIndex)}
                disabled={!route.office_location_id}
              >
                <Plus size={15} className="me-1" /> Tambah Penerima
              </button>
            </div>

            {!route.office_location_id && (
              <div className="alert alert-warning small rounded-4 mb-3">
                Pilih lokasi kantor dulu sebelum menambahkan atau memilih penerima.
              </div>
            )}

            <div className="d-flex flex-column gap-3">
              {(route.recipients || []).map((recipient, recipientIndex) => (
                <div
                  key={recipient.temp_id || recipientIndex}
                  className="border rounded-4 p-3 p-lg-4 bg-light"
                >
                  <div className="d-flex justify-content-between align-items-center gap-3 mb-3">
                    <div className="fw-bold text-primary d-flex align-items-center gap-2">
                      <UserRound size={18} />
                      Penerima {recipientIndex + 1}
                    </div>

                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger border-0"
                      onClick={() => removeRecipient(routeIndex, recipientIndex)}
                      disabled={(route.recipients || []).length <= 1}
                    >
                      <Trash2 size={15} className="me-1" /> Hapus
                    </button>
                  </div>

                  <div className="row g-3 mb-4">
                    <div className="col-12 col-lg-6">
                      <SearchSelectField
                        label="Nama Penerima"
                        placeholder="Ketik nama penerima..."
                        valueLabel={recipient.recipient_name}
                        loadOptions={(query) =>
                          loadUsersByLocation(query, route.office_location_id)
                        }
                        onSelect={(selected) =>
                          setRecipientUser(routeIndex, recipientIndex, selected)
                        }
                        onClear={() => setRecipientUser(routeIndex, recipientIndex, null)}
                        minQueryLength={2}
                        disabled={!route.office_location_id}
                        helperText={
                          route.office_location_id
                            ? "Pilih user yang sudah terdaftar di sistem."
                            : "Pilih lokasi dulu."
                        }
                        emptyText="Penerima tidak ditemukan pada lokasi ini."
                      />
                    </div>

                    <div className="col-12 col-lg-6">
                      <label className="form-label fw-semibold small text-secondary">
                        Ruangan / Catatan Penerima
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-lg"
                        placeholder="Misal: Ruang IT lantai 2"
                        value={recipient.notes || ""}
                        onChange={(event) =>
                          updateRecipient(routeIndex, recipientIndex, "notes", event.target.value)
                        }
                      />
                      <div className="small text-secondary mt-1">
                        Field ini dikirim sebagai notes penerima.
                      </div>
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="small fw-bold mb-0">Barang untuk penerima ini</h5>
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm rounded-3 fw-semibold"
                      onClick={() => addItem(routeIndex, recipientIndex)}
                    >
                      <Plus size={14} className="me-1" /> Tambah Barang
                    </button>
                  </div>

                  <div className="d-flex flex-column gap-3">
                    {(recipient.items || []).map((item, itemIndex) => (
                      <div
                        key={item.temp_id || itemIndex}
                        className="bg-white border rounded-4 p-3"
                      >
                        <div className="d-flex justify-content-between align-items-center gap-3 mb-3">
                          <div className="fw-bold small d-flex align-items-center gap-2">
                            <Package size={16} className="text-primary" />
                            Barang {itemIndex + 1}
                          </div>

                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger border-0"
                            onClick={() => removeItem(routeIndex, recipientIndex, itemIndex)}
                            disabled={(recipient.items || []).length <= 1}
                          >
                            <Trash2 size={15} className="me-1" /> Hapus
                          </button>
                        </div>

                        <div className="row g-3">
                          <div className="col-12 col-lg-5">
                            <label className="form-label fw-semibold small text-secondary">
                              Nama Barang
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              placeholder="Misal: Dokumen Kontrak A"
                              value={item.item_name || ""}
                              onChange={(event) =>
                                updateItem(
                                  routeIndex,
                                  recipientIndex,
                                  itemIndex,
                                  "item_name",
                                  event.target.value,
                                )
                              }
                            />
                          </div>

                          <div className="col-12 col-lg-7">
                            <label className="form-label fw-semibold small text-secondary">
                              Tipe Barang
                            </label>
                            <div className="row g-2">
                              <div className="col-6">
                                <ItemTypeRadio
                                  value="DOCUMENT"
                                  checked={item.item_type === "DOCUMENT"}
                                  icon={FileText}
                                  label="Document"
                                  onChange={(value) =>
                                    updateItem(
                                      routeIndex,
                                      recipientIndex,
                                      itemIndex,
                                      "item_type",
                                      value,
                                    )
                                  }
                                />
                              </div>
                              <div className="col-6">
                                <ItemTypeRadio
                                  value="PACKAGE"
                                  checked={item.item_type === "PACKAGE"}
                                  icon={Package}
                                  label="Package"
                                  onChange={(value) =>
                                    updateItem(
                                      routeIndex,
                                      recipientIndex,
                                      itemIndex,
                                      "item_type",
                                      value,
                                    )
                                  }
                                />
                              </div>
                            </div>
                          </div>

                          <div className="col-12">
                            <label className="form-label fw-semibold small text-secondary">
                              Deskripsi Barang
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              placeholder="Misal: Dokumen kontrak asli"
                              value={item.description || ""}
                              onChange={(event) =>
                                updateItem(
                                  routeIndex,
                                  recipientIndex,
                                  itemIndex,
                                  "description",
                                  event.target.value,
                                )
                              }
                            />
                          </div>

                          <div className="col-12 col-lg-7">
                            <label className="form-label fw-semibold small text-secondary">
                              Gambar Barang (Opsional, max 1 gambar)
                            </label>
                            <div className="input-group">
                              <span className="input-group-text bg-light text-secondary">
                                <ImageIcon size={18} />
                              </span>
                              <input
                                type="file"
                                className="form-control"
                                accept="image/*"
                                onChange={(event) => {
                                  const file = event.target.files?.[0] || null;
                                  updateItem(
                                    routeIndex,
                                    recipientIndex,
                                    itemIndex,
                                    "image_file",
                                    file,
                                  );
                                  updateItem(
                                    routeIndex,
                                    recipientIndex,
                                    itemIndex,
                                    "image_name",
                                    file?.name || "",
                                  );
                                }}
                              />
                            </div>
                            {item.image_name ? (
                              <div className="small text-success mt-1 text-truncate">
                                File terpilih: {item.image_name}
                              </div>
                            ) : (
                              <div className="small text-secondary mt-1">
                                Boleh dikosongkan jika tidak ada foto barang.
                              </div>
                            )}
                          </div>

                          <div className="col-12 col-lg-5">
                            <label
                              className="border rounded-4 p-3 d-flex align-items-start gap-3 h-100 bg-light"
                              role="button"
                            >
                              <input
                                type="checkbox"
                                className="form-check-input mt-1"
                                checked={Boolean(item.is_round_trip)}
                                onChange={(event) =>
                                  updateItem(
                                    routeIndex,
                                    recipientIndex,
                                    itemIndex,
                                    "is_round_trip",
                                    event.target.checked,
                                  )
                                }
                              />
                              <div>
                                <div className="fw-bold small d-flex align-items-center gap-1">
                                  <ArrowRightLeft size={15} /> Round Trip
                                </div>
                                <div className="small text-secondary">
                                  Aktifkan jika barang ini perlu kembali ke pengirim.
                                </div>
                              </div>
                            </label>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
