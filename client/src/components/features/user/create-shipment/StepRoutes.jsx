/* eslint-disable no-unused-vars */
import { Plus, Trash2, MapPin } from "lucide-react";
import AsyncSelect from "react-select/async";
import useCreateShipmentStore from "@/stores/createShipmentStore";
import { searchUsersApi, searchLocationsApi } from "@/api/searchService";

// Styling kustom biar React Select nyatu sama gaya Bootstrap kamu
const customSelectStyles = {
  control: (provided) => ({
    ...provided,
    minHeight: "48px", // Setara .form-control-lg
    borderRadius: "0.5rem",
    borderColor: "#dee2e6",
    boxShadow: "none",
    "&:hover": { borderColor: "#0d6efd" },
  }),
};

export default function StepRoutes() {
  const { routes, addRoute, removeRoute, updateRoute } = useCreateShipmentStore();

  // Fungsi fetcher untuk AsyncSelect
  const loadUsers = async (inputValue) => {
    if (!inputValue) return [];
    try {
      const res = await searchUsersApi(inputValue);
      // Map sesuai kebutuhan react-select ({ value, label })
      return res.data.map((user) => ({
        value: user.id,
        label: `${user.fullname} (${user.role}) - ${user.email}`,
      }));
    } catch (err) {
      return [];
    }
  };

  const loadLocations = async (inputValue) => {
    if (!inputValue) return [];
    try {
      const res = await searchLocationsApi(inputValue);
      return res.data.map((loc) => ({
        value: loc.id,
        label: `${loc.name} - ${loc.code}`,
      }));
    } catch (err) {
      return [];
    }
  };

  return (
    <section className="animate__animated animate__fadeIn">
      <h2 className="h4 fw-bold mb-2">Tujuan & Rute</h2>
      <p className="text-secondary mb-4">Tambahkan rute dan penerima sesuai urutan pengiriman.</p>

      <div className="d-flex flex-column gap-3 mb-4">
        {routes.map((route, index) => (
          <div key={index} className="border border-2 rounded-4 p-4 position-relative">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="badge bg-primary text-white px-3 py-2 rounded-pill fw-bold">
                <MapPin size={14} className="me-1 mb-1" /> Rute Ke-{index + 1}
              </span>
              <button
                className="btn btn-sm btn-outline-danger border-0 d-flex align-items-center"
                onClick={() => removeRoute(index)}
              >
                <Trash2 size={16} className="me-1" />{" "}
                <span className="d-none d-sm-inline">Hapus</span>
              </button>
            </div>

            <div className="row g-3">
              <div className="col-12 col-lg-5">
                <label className="form-label fw-semibold small text-secondary">Penerima</label>
                <AsyncSelect
                  cacheOptions
                  defaultOptions
                  loadOptions={loadUsers}
                  styles={customSelectStyles}
                  placeholder="Ketik nama user..."
                  noOptionsMessage={() => "Tidak ditemukan"}
                  // Tampilkan value tersimpan dari Zustand
                  value={
                    route.recipient_user_id
                      ? { value: route.recipient_user_id, label: route.recipient_name }
                      : null
                  }
                  onChange={(selected) => {
                    updateRoute(index, "recipient_user_id", selected ? selected.value : "");
                    updateRoute(index, "recipient_name", selected ? selected.label : ""); // Simpan nama buat UI
                  }}
                />
              </div>
              <div className="col-12 col-lg-7">
                <label className="form-label fw-semibold small text-secondary">
                  Lokasi Ruangan
                </label>
                <AsyncSelect
                  cacheOptions
                  defaultOptions
                  loadOptions={loadLocations}
                  styles={customSelectStyles}
                  placeholder="Ketik nama lokasi/ruangan..."
                  noOptionsMessage={() => "Tidak ditemukan"}
                  value={
                    route.office_location_id
                      ? { value: route.office_location_id, label: route.location_name }
                      : null
                  }
                  onChange={(selected) => {
                    updateRoute(index, "office_location_id", selected ? selected.value : "");
                    updateRoute(index, "location_name", selected ? selected.label : "");
                  }}
                />
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold small text-secondary">
                  Catatan Tujuan
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Misal: Titip di resepsionis / Tolong minta tanda tangan"
                  value={route.notes}
                  onChange={(e) => updateRoute(index, "notes", e.target.value)}
                />
              </div>
            </div>
          </div>
        ))}

        {routes.length === 0 && (
          <div className="text-center p-5 border border-2 rounded-4 border-dashed bg-light text-secondary">
            Belum ada rute tujuan yang ditambahkan.
          </div>
        )}
      </div>

      <button
        className="btn btn-outline-primary border-2 border-dashed w-100 rounded-4 py-3 fw-bold"
        onClick={addRoute}
      >
        <Plus size={20} className="me-2" /> Tambah Rute Baru
      </button>
    </section>
  );
}
