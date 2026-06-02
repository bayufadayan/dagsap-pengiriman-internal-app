import { Form } from "react-bootstrap";
import { MyInputField, MyTextAreaField } from "@/components/ui/MyInputField";

export default function StepInformation({ formData, updateFormData }) {
  return (
    <section className="animate__animated animate__fadeIn">
      <h2 className="h4 fw-bold mb-2">Informasi Dasar</h2>
      <p className="text-secondary mb-4">Isi rincian informasi untuk pengiriman ini.</p>

      <div className="row g-4">
        {/* Kolom dibikin full tapi rapi */}
        <div className="col-12">
          <MyInputField
            label="Judul Pengiriman"
            id="title"
            placeholder="Misal: Laporan Penjualan Bulan Juni"
            value={formData.title}
            onChange={(e) => updateFormData("title", e.target.value)}
          />
        </div>

        <div className="col-12">
          <MyTextAreaField
            label="Deskripsi Tambahan"
            id="description"
            rows={4}
            placeholder="Opsional, tambahkan catatan jika perlu"
            value={formData.description}
            onChange={(e) => updateFormData("description", e.target.value)}
          />
        </div>

        <div className="col-12 col-lg-8">
          <div className="d-flex justify-content-between align-items-center border rounded-4 p-3 bg-light">
            <div>
              <div className="fw-bold mb-1">Kembali ke Pengirim (Round Trip)</div>
              <div className="small text-secondary">
                Aktifkan jika barang perlu dikembalikan ke kamu setelah semua tujuan selesai.
              </div>
            </div>
            <Form.Check
              type="switch"
              id="round-trip-switch"
              checked={formData.is_round_trip}
              onChange={(e) => updateFormData("is_round_trip", e.target.checked)}
              style={{ transform: "scale(1.2)" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
