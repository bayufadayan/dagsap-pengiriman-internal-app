import { MyInputField, MyTextAreaField } from "@/components/ui/MyInputField";
import useCreateShipmentStore from "@/stores/createShipmentStore";

export default function StepInformation() {
  const { title, description, updateInfo } = useCreateShipmentStore();

  return (
    <section className="animate__animated animate__fadeIn">
      <h2 className="h4 fw-bold mb-2">Informasi Dasar</h2>
      <p className="text-secondary mb-4">
        Isi data utama pengiriman. Status, kode resi, dan pembuat akan diatur otomatis oleh sistem.
      </p>

      <div className="row g-4">
        <div className="col-12">
          <MyInputField
            label="Judul Pengiriman"
            id="title"
            placeholder="Misal: Pengiriman dokumen kontrak"
            value={title}
            onChange={(e) => updateInfo("title", e.target.value)}
          />
        </div>

        <div className="col-12">
          <MyTextAreaField
            label="Deskripsi Pengiriman"
            id="description"
            rows={4}
            placeholder="Misal: Dokumen kontrak untuk cabang Sentul"
            value={description}
            onChange={(e) => updateInfo("description", e.target.value)}
          />
        </div>

        <div className="col-12">
          <div className="alert alert-primary border-0 rounded-4 small mb-0">
            <div className="fw-bold mb-1">Catatan sistem</div>
            <div>
              Field <strong>status</strong>, <strong>shipment_code</strong>, dan{" "}
              <strong>creator_user_id</strong> tidak perlu diisi dari frontend karena akan dibuat
              oleh backend saat pengiriman dikirim.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
