import { CheckCircle } from "lucide-react";

export default function StepReview({ formData, setStep }) {
  return (
    <section className="animate__animated animate__fadeIn">
      <div className="d-flex align-items-center mb-2">
        <CheckCircle size={28} className="text-success me-2" />
        <h2 className="h4 fw-bold mb-0">Konfirmasi Data</h2>
      </div>
      <p className="text-secondary mb-4">
        Pastikan data pengiriman sudah benar sebelum diajukan ke admin.
      </p>

      {/* Grid 2 Kolom di Desktop */}
      <div className="row g-4">
        {/* Review Informasi - Kiri */}
        <div className="col-12 col-lg-6">
          <div className="border border-2 rounded-4 p-4 bg-light h-100">
            <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
              <h3 className="h6 fw-bold mb-0">Informasi Dasar</h3>
              <button
                className="btn btn-link btn-sm fw-semibold text-decoration-none p-0"
                onClick={() => setStep(1)}
              >
                Edit
              </button>
            </div>
            <ReviewRow
              label="Judul"
              value={formData.title || <span className="text-danger">Belum diisi</span>}
            />
            <ReviewRow label="Deskripsi" value={formData.description || "-"} />
            <ReviewRow
              label="Tujuan Akhir"
              value={formData.is_round_trip ? "Kembali ke Pengirim" : "Berhenti di rute terakhir"}
            />
          </div>
        </div>

        {/* Review Barang - Kanan */}
        <div className="col-12 col-lg-6">
          <div className="border border-2 rounded-4 p-4 bg-light h-100">
            <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
              <h3 className="h6 fw-bold mb-0">Daftar Barang ({formData.items.length})</h3>
              <button
                className="btn btn-link btn-sm fw-semibold text-decoration-none p-0"
                onClick={() => setStep(3)}
              >
                Edit
              </button>
            </div>
            {formData.items.length === 0 ? (
              <div className="text-secondary small">Tidak ada barang</div>
            ) : (
              formData.items.map((item, i) => (
                <div key={i} className="mb-3 d-flex justify-content-between align-items-center">
                  <div>
                    <div className="fw-bold">{item.item_name || "Tanpa Nama"}</div>
                    <div className="small text-secondary text-capitalize">{item.item_type}</div>
                  </div>
                  {item.image_file && (
                    <span className="badge bg-success-subtle text-success border border-success">
                      Terdapat Foto
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Review Rute - Full Width di Bawah */}
        <div className="col-12">
          <div className="border border-2 rounded-4 p-4 bg-white">
            <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
              <h3 className="h6 fw-bold mb-0">Rute Pengiriman ({formData.routes.length})</h3>
              <button
                className="btn btn-link btn-sm fw-semibold text-decoration-none p-0"
                onClick={() => setStep(2)}
              >
                Edit
              </button>
            </div>

            <div className="row g-3">
              {formData.routes.length === 0 ? (
                <div className="col-12 text-secondary small">Tidak ada rute</div>
              ) : (
                formData.routes.map((route, i) => (
                  <div key={i} className="col-12 col-lg-6">
                    <div className="p-3 bg-light rounded-3 border">
                      <div className="fw-bold text-primary mb-1">Rute Ke-{i + 1}</div>
                      <div className="small mb-1">
                        <span className="text-secondary">Penerima:</span>{" "}
                        {route.recipient_user_id || "-"}
                      </div>
                      <div className="small mb-1">
                        <span className="text-secondary">Lokasi:</span>{" "}
                        {route.office_location_id || "-"}
                      </div>
                      <div className="small">
                        <span className="text-secondary">Catatan:</span> {route.notes || "-"}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div className="row mb-2">
      <div className="col-5 text-secondary small fw-medium">{label}</div>
      <div className="col-7 fw-semibold small">{value}</div>
    </div>
  );
}
