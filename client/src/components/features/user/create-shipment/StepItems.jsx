import { Plus, Trash2, Image as ImageIcon, Package } from "lucide-react";
import useCreateShipmentStore from "@/stores/createShipmentStore";

export default function StepItems() {
  const { items, addItem, removeItem, updateItem } = useCreateShipmentStore();

  return (
    <section className="animate__animated animate__fadeIn">
      <h2 className="h4 fw-bold mb-2">Daftar Barang</h2>
      <p className="text-secondary mb-4">
        Masukkan detail barang atau dokumen yang akan dibawa kurir.
      </p>

      {/* Info peringatan gambar hilang saat refresh */}
      <div className="alert alert-info small rounded-3 border-0 bg-info-subtle text-info-emphasis mb-4">
        💡 Data form akan tersimpan otomatis. Namun, jika Anda me-refresh halaman,{" "}
        <strong>file foto harus diunggah ulang</strong>.
      </div>

      <div className="d-flex flex-column gap-3 mb-4">
        {items.map((item, index) => (
          <div key={index} className="border border-2 rounded-4 p-4 bg-white">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="fw-bold d-flex align-items-center text-primary">
                <Package size={18} className="me-2" /> Barang {index + 1}
              </span>
              <button
                className="btn btn-sm btn-outline-danger border-0 px-2 py-1"
                onClick={() => removeItem(index)}
              >
                <Trash2 size={16} className="me-1" /> Hapus
              </button>
            </div>

            <div className="row g-3">
              <div className="col-12 col-lg-5">
                <label className="form-label fw-semibold small text-secondary">Nama Barang</label>
                <input
                  type="text"
                  className="form-control form-control-lg"
                  placeholder="Misal: Laporan Keuangan"
                  value={item.item_name}
                  onChange={(e) => updateItem(index, "item_name", e.target.value)}
                />
              </div>
              <div className="col-12 col-lg-3">
                <label className="form-label fw-semibold small text-secondary">Tipe</label>
                <select
                  className="form-select form-select-lg"
                  value={item.item_type}
                  onChange={(e) => updateItem(index, "item_type", e.target.value)}
                >
                  <option value="document">Dokumen</option>
                  <option value="package">Paket</option>
                </select>
              </div>
              <div className="col-12 col-lg-4">
                <label className="form-label fw-semibold small text-secondary">
                  Foto (Opsional)
                </label>
                <div className="input-group input-group-lg">
                  <span className="input-group-text bg-light text-secondary">
                    <ImageIcon size={20} />
                  </span>
                  <input
                    type="file"
                    className="form-control"
                    accept="image/*"
                    onChange={(e) => updateItem(index, "image_file", e.target.files[0])}
                  />
                </div>
                {/* Tanda UI kalau file sudah dipilih (berguna setelah refresh jika file hilang) */}
                {item.image_file ? (
                  <div className="small text-success mt-1 text-truncate">
                    File terpilih: {item.image_file.name}
                  </div>
                ) : (
                  <div className="small text-danger mt-1">Belum ada file dipilih</div>
                )}
              </div>
              <div className="col-12">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Catatan tambahan (opsional)"
                  value={item.description}
                  onChange={(e) => updateItem(index, "description", e.target.value)}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        className="btn btn-outline-primary border-2 border-dashed w-100 rounded-4 py-3 fw-bold"
        onClick={addItem}
      >
        <Plus size={20} className="me-2" /> Tambah Barang
      </button>
    </section>
  );
}
