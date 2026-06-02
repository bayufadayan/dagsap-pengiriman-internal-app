import { Plus, Trash2, MapPin } from "lucide-react";

export default function StepRoutes({ formData, updateFormData }) {
  const addRoute = () => {
    updateFormData("routes", [
      ...formData.routes,
      { recipient_user_id: "", office_location_id: "", notes: "" },
    ]);
  };

  const removeRoute = (index) => {
    const newRoutes = formData.routes.filter((_, i) => i !== index);
    updateFormData("routes", newRoutes);
  };

  const handleChange = (index, field, value) => {
    const newRoutes = [...formData.routes];
    newRoutes[index][field] = value;
    updateFormData("routes", newRoutes);
  };

  return (
    <section className="animate__animated animate__fadeIn">
      <h2 className="h4 fw-bold mb-2">Tujuan & Rute</h2>
      <p className="text-secondary mb-4">Tambahkan rute dan penerima sesuai urutan pengiriman.</p>

      <div className="d-flex flex-column gap-3 mb-4">
        {formData.routes.map((route, index) => (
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
                <span className="d-none d-sm-inline">Hapus Rute</span>
              </button>
            </div>

            {/* Grid Horizontal di Desktop, Stack di Mobile */}
            <div className="row g-3">
              <div className="col-12 col-lg-5">
                <label className="form-label fw-semibold small text-secondary">
                  ID User / Nama Penerima
                </label>
                <input
                  type="text"
                  className="form-control form-control-lg"
                  placeholder="Cari user..."
                  value={route.recipient_user_id}
                  onChange={(e) => handleChange(index, "recipient_user_id", e.target.value)}
                />
              </div>
              <div className="col-12 col-lg-7">
                <label className="form-label fw-semibold small text-secondary">
                  ID Lokasi Ruangan
                </label>
                <input
                  type="text"
                  className="form-control form-control-lg"
                  placeholder="Cari lokasi..."
                  value={route.office_location_id}
                  onChange={(e) => handleChange(index, "office_location_id", e.target.value)}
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
                  onChange={(e) => handleChange(index, "notes", e.target.value)}
                />
              </div>
            </div>
          </div>
        ))}

        {formData.routes.length === 0 && (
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
