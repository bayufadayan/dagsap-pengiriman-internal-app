import "./ShipmentItemEditor.css";

import { FileImage, Upload, X } from "lucide-react";
import { useState } from "react";

export default function ShipmentItemEditor({ item, shipmentCategory, onSave, onCancel }) {
  const isDocument = shipmentCategory === "document";
  const [name, setName] = useState(item.item_name || "");
  const [quantity, setQuantity] = useState(item.quantity || 1);
  const [description, setDescription] = useState(item.description || "");
  const [imageFile, setImageFile] = useState(item.imageFile || null);
  const [preview, setPreview] = useState(item.imagePreviewUrl || "");

  function handleImage(event) {
    const file = event.target.files?.[0];

    if (!file?.type?.startsWith("image/")) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImageFile(file);

      setPreview(typeof reader.result === "string" ? reader.result : "");
    };
    reader.readAsDataURL(file);
  }

  function handleSave() {
    const itemName = name.trim();
    if (!itemName) {
      return;
    }

    onSave({
      ...item,
      item_name: itemName,
      quantity: isDocument ? 1 : Math.max(Number(quantity) || 1, 1),
      description: description.trim(),
      imageFile,
      imagePreviewUrl: preview,
    });
  }

  return (
    <div className="create-shipment-modal__item-editor">
      <div className="create-shipment-modal__item-editor-header">
        <strong>
          {item.item_name ? "Edit" : "Tambah"} {isDocument ? "Dokumen" : "Barang"}
        </strong>

        <button type="button" onClick={onCancel} aria-label="Tutup editor item">
          <X size={15} />
        </button>
      </div>

      <div className="create-shipment-modal__item-editor-content">
        <label
          className={`create-shipment-modal__item-upload${
            preview ? " create-shipment-modal__item-upload--preview" : ""
          }`}
        >
          {preview ? <img src={preview} alt="Preview item" /> : <FileImage size={22} />}

          <input type="file" accept="image/*" onChange={handleImage} />

          <span>
            <Upload size={13} />
            {preview ? "Ubah Foto" : "Tambah Foto"}
            {!preview && <small>Opsional</small>}
          </span>
        </label>

        <div className="create-shipment-modal__item-fields">
          <label>
            <span>Nama {isDocument ? "Dokumen" : "Barang"}</span>
            <input
              autoFocus
              type="text"
              value={name}
              placeholder="Masukkan nama item"
              onChange={(event) => setName(event.target.value)}
            />
          </label>

          {!isDocument && (
            <label>
              <span>Jumlah</span>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
              />
            </label>
          )}

          <label>
            <span>Keterangan (Opsional)</span>
            <textarea
              rows="3"
              value={description}
              placeholder="Tambahkan keterangan item"
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>
        </div>
      </div>

      <div className="create-shipment-modal__item-editor-actions">
        <button type="button" onClick={onCancel}>
          Batal
        </button>
        <button type="button" disabled={!name.trim()} onClick={handleSave}>
          Simpan
        </button>
      </div>
    </div>
  );
}
