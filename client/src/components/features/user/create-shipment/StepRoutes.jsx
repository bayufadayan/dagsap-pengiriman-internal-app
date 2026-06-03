import { useCallback } from "react";
import { Plus, Trash2, MapPin } from "lucide-react";

import SearchSelectField from "@/components/features/user/create-shipment/SearchSelectField";

import { searchLocationsApi, searchUsersApi } from "@/api/searchService";
import useCreateShipmentStore from "@/stores/createShipmentStore";

export default function StepRoutes() {
  const { routes, addRoute, removeRoute, updateRoute } = useCreateShipmentStore();

  const loadUsers = useCallback(async (query) => {
    const response = await searchUsersApi(query);

    return (response.data || []).map((user) => ({
      value: user.id,
      label: user.fullname,
      description: `${user.email} • ${user.role}${user.phone ? ` • ${user.phone}` : ""}`,
      raw: user,
    }));
  }, []);

  const loadLocations = useCallback(async (query) => {
    const response = await searchLocationsApi(query);

    return (response.data || []).map((location) => ({
      value: location.id,
      label: `${location.name} - ${location.code}`,
      description: `${location.building || "-"} • ${location.department || "-"}`,
      raw: location,
    }));
  }, []);

  return (
    <section className="animate__animated animate__fadeIn">
      <h2 className="h4 fw-bold mb-2">Tujuan & Rute</h2>
      <p className="text-secondary mb-4">Tambahkan rute dan penerima sesuai urutan pengiriman.</p>

      <div className="d-flex flex-column gap-3 mb-4">
        {routes.map((route, index) => (
          <div key={index} className="border border-2 rounded-4 p-4 position-relative bg-white">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="badge bg-primary text-white px-3 py-2 rounded-pill fw-bold">
                <MapPin size={14} className="me-1 mb-1" /> Rute Ke-{index + 1}
              </span>

              <button
                type="button"
                className="btn btn-sm btn-outline-danger border-0 d-flex align-items-center"
                onClick={() => removeRoute(index)}
              >
                <Trash2 size={16} className="me-1" />
                <span className="d-none d-sm-inline">Hapus</span>
              </button>
            </div>

            <div className="row g-3">
              <div className="col-12 col-lg-5">
                <SearchSelectField
                  label="Penerima"
                  placeholder="Ketik minimal 2 huruf nama/email..."
                  valueLabel={route.recipient_name}
                  loadOptions={loadUsers}
                  onSelect={(selected) => {
                    updateRoute(index, "recipient_user_id", selected.value);
                    updateRoute(index, "recipient_name", selected.label);
                  }}
                  onClear={() => {
                    updateRoute(index, "recipient_user_id", "");
                    updateRoute(index, "recipient_name", "");
                  }}
                />
              </div>

              <div className="col-12 col-lg-7">
                <SearchSelectField
                  label="Lokasi Ruangan"
                  placeholder="Ketik minimal 2 huruf lokasi/kode..."
                  valueLabel={route.location_name}
                  loadOptions={loadLocations}
                  onSelect={(selected) => {
                    updateRoute(index, "office_location_id", selected.value);
                    updateRoute(index, "location_name", selected.label);
                  }}
                  onClear={() => {
                    updateRoute(index, "office_location_id", "");
                    updateRoute(index, "location_name", "");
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
                  onChange={(event) => updateRoute(index, "notes", event.target.value)}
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
        type="button"
        className="btn btn-outline-primary border-2 border-dashed w-100 rounded-4 py-3 fw-bold"
        onClick={addRoute}
      >
        <Plus size={20} className="me-2" /> Tambah Rute Baru
      </button>
    </section>
  );
}
