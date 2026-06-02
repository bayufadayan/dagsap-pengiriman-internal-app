import { Plus, Trash2, Image as ImageIcon, Package } from "lucide-react";

export default function StepItems({ formData, updateFormData }) {
  const addItem = () => {
    updateFormData("items", [
      ...formData.items,
      { item_name: "", item_type: "document", description: "", image_file: null },
    ]);
  };

  const removeItem = (index) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    updateFormData("items", newItems);
  };

  const handleChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    updateFormData("items", newItems);
  };

  return (
    <section className="animate__animated animate__fadeIn">
      <h2 className="h4 fw-bold mb-2">Daftar Barang</h2>
      <p className="text-secondary mb-4">
        Masukkan detail barang atau dokumen yang akan dibawa kurir.
      </p>

      <div className="d-flex flex-column gap-3 mb-4">
        {formData.items.map((item, index) => (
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

            {/* Grid 3 Kolom Sejajar di Desktop */}
            <div className="row g-3">
              <div className="col-12 col-lg-5">
                <label className="form-label fw-semibold small text-secondary">Nama Barang</label>
                <input
                  type="text"
                  className="form-control form-control-lg"
                  placeholder="Misal: Laporan Keuangan"
                  value={item.item_name}
                  onChange={(e) => handleChange(index, "item_name", e.target.value)}
                />
              </div>
              <div className="col-12 col-lg-3">
                <label className="form-label fw-semibold small text-secondary">Tipe</label>
                <select
                  className="form-select form-select-lg"
                  value={item.item_type}
                  onChange={(e) => handleChange(index, "item_type", e.target.value)}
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
                    onChange={(e) => handleChange(index, "image_file", e.target.files[0])}
                  />
                </div>
              </div>

              <div className="col-12">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Catatan tambahan untuk barang ini (opsional)"
                  value={item.description}
                  onChange={(e) => handleChange(index, "description", e.target.value)}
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
