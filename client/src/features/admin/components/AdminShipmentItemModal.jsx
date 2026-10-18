import { useState } from "react";
import Modal from "react-bootstrap/Modal";

import { uploadShipmentItemImages } from "@/features/uploads/api/uploadApi";

import { createAdminShipmentItem, deleteAdminShipmentItem, updateAdminShipmentItem } from "../api/adminShipmentApi";

export default function AdminShipmentItemModal({ shipment, item, action, onClose, onSaved }) {
  const [name, setName] = useState(item?.item_name ?? "");
  const [quantity, setQuantity] = useState(item?.quantity ?? 1);
  const [description, setDescription] = useState(item?.description ?? "");
  const [file, setFile] = useState(null);
  const [clearImage, setClearImage] = useState(false);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const isDelete = action === "delete";
  const isCreate = action === "create";

  async function submit(event) {
    event.preventDefault();
    setSaving(true); setError("");
    try {
      if (isDelete) {
        await deleteAdminShipmentItem(shipment.id, item.id, reason);
      } else {
        let imageId;
        if (file) {
          const result = await uploadShipmentItemImages([{ fieldName: "item_photo", file }]);
          imageId = result.item_photo?.image_management_id;
          if (!imageId) throw new Error("Foto sudah diunggah, tetapi ID upload tidak ditemukan.");
        } else if (clearImage) {
          imageId = null;
        }
        const payload = { item_name: name.trim(), quantity: Number(quantity), description: description.trim() || null };
        if (imageId !== undefined) payload.image_management_id = imageId;
        if (isCreate) await createAdminShipmentItem(shipment.id, payload);
        else await updateAdminShipmentItem(shipment.id, item.id, { ...payload, reason });
      }
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? requestError.message ?? "Aksi item gagal.");
    } finally { setSaving(false); }
  }

  return <Modal show centered onHide={saving ? undefined : onClose}>
    <form onSubmit={submit}>
      <Modal.Header closeButton={!saving}><Modal.Title>{isDelete ? "Hapus item" : isCreate ? "Tambah item" : "Edit item"}</Modal.Title></Modal.Header>
      <Modal.Body className="admin-shipment__form">
        {error && <div role="alert" className="alert alert-danger">{error}</div>}
        {isDelete ? <p>Hapus item <strong>{item.item_name}</strong>? Aksi ini dicatat di audit log dan tidak bisa dibatalkan otomatis.</p> : <>
          <label>Nama item<input className="form-control" minLength={2} maxLength={200} required value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label>Jumlah<input className="form-control" type="number" min={1} disabled={shipment.shipment_category === "document"} value={shipment.shipment_category === "document" ? 1 : quantity} onChange={(event) => setQuantity(event.target.value)} /></label>
          <label>Deskripsi<input className="form-control" value={description} onChange={(event) => setDescription(event.target.value)} /></label>
          <label>{item?.img_item_url ? "Ganti foto item (opsional)" : "Foto item (opsional)"}<input className="form-control" type="file" accept="image/*" onChange={(event) => { setFile(event.target.files?.[0] ?? null); setClearImage(false); }} /></label>
          {item?.img_item_url && <label className="admin-shipment__check"><input type="checkbox" checked={clearImage} onChange={(event) => { setClearImage(event.target.checked); if (event.target.checked) setFile(null); }} /> Hapus referensi foto dari item</label>}
        </>}
        {!isCreate && <label>Alasan perubahan<textarea className="form-control" required minLength={10} maxLength={1000} rows={2} value={reason} onChange={(event) => setReason(event.target.value)} /></label>}
      </Modal.Body>
      <Modal.Footer><button className="btn btn-outline-secondary" type="button" disabled={saving} onClick={onClose}>Batal</button><button className={`btn ${isDelete ? "btn-danger" : "btn-primary"}`} type="submit" disabled={saving}>{saving ? "Memproses..." : isDelete ? "Ya, hapus" : "Simpan item"}</button></Modal.Footer>
    </form>
  </Modal>;
}
