import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import { uploadShipmentItemImages } from "@/features/uploads/api/uploadApi";

import { getAdminLocations, getAdminUsers } from "../api/adminMasterApi";
import { createAdminShipment } from "../api/adminShipmentApi";

export default function AdminShipmentCreateModal({ onClose, onSaved }) {
  const [locations, setLocations] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [userQuery, setUserQuery] = useState("");
  const [lookupError, setLookupError] = useState("");
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    on_behalf_of_user_id: "", shipment_category: "document", sender_id: "", sender_name: "",
    sender_phone: "", recipient_id: "", recipient_name: "", recipient_phone: "",
    recipient_alias: "", origin_location_id: "", destination_location_id: "", notes: "",
    is_round_trip: false,
  });
  const [items, setItems] = useState([{ item_name: "", quantity: 1, description: "", imageFile: null }]);

  useEffect(() => {
    const controller = new AbortController();
    getAdminLocations({ is_active: true, limit: 100 }, { signal: controller.signal })
      .then((response) => { if (!controller.signal.aborted) setLocations(response.rows ?? []); })
      .catch((requestError) => { if (!controller.signal.aborted) setLookupError(requestError.response?.data?.message ?? "Daftar lokasi gagal dimuat."); })
      .finally(() => { if (!controller.signal.aborted) setLoadingOptions(false); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    getAdminUsers({ q: userQuery, is_active: true, limit: 100 }, { signal: controller.signal })
      .then((response) => { if (!controller.signal.aborted) setUsers(response.rows ?? []); })
      .catch((requestError) => { if (!controller.signal.aborted) setLookupError(requestError.response?.data?.message ?? "Daftar pengguna gagal dimuat."); });
    return () => controller.abort();
  }, [userQuery]);

  function change(key, value) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function chooseUser(key, id) {
    const user = [...users, ...selectedUsers].find((item) => item.id === id);
    if (user) setSelectedUsers((previous) => previous.some((item) => item.id === id) ? previous : [...previous, user]);
    setForm((previous) => ({
      ...previous,
      [key]: id,
      ...(key === "on_behalf_of_user_id" && user ? { sender_id: user.id, sender_name: user.name, sender_phone: user.phone ?? "" } : {}),
      ...(key === "sender_id" && user ? { sender_name: user.name, sender_phone: user.phone ?? "" } : {}),
      ...(key === "recipient_id" && user ? { recipient_name: user.name, recipient_phone: user.phone ?? "" } : {}),
    }));
  }

  const userOptions = [...selectedUsers, ...users.filter((user) => !selectedUsers.some((selected) => selected.id === user.id))];

  function changeItem(index, key, value) {
    setItems((previous) => previous.map((item, position) => position === index ? { ...item, [key]: value } : item));
  }

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      if (items.some((item) => item.item_name.trim().length < 2)) throw new Error("Setiap item wajib memiliki nama minimal 2 karakter.");
      let uploadResult = {};
      const files = items.flatMap((item, index) => item.imageFile ? [{ fieldName: `item_${index}`, file: item.imageFile }] : []);
      if (files.length) uploadResult = await uploadShipmentItemImages(files);
      const mappedItems = items.map((item, index) => {
        const uploadedImage = uploadResult[`item_${index}`];
        if (item.imageFile && !uploadedImage?.image_management_id) throw new Error(`Upload foto item ${index + 1} tidak lengkap.`);
        return {
          item_name: item.item_name.trim(), quantity: form.shipment_category === "document" ? 1 : Number(item.quantity),
          description: item.description.trim() || null,
          image_management_id: uploadedImage?.image_management_id ?? null,
        };
      });
      await createAdminShipment({
        ...form, on_behalf_of_user_id: form.on_behalf_of_user_id || null,
        sender_id: form.sender_id || null, sender_phone: form.sender_phone || null,
        recipient_id: form.recipient_id || null, recipient_alias: form.recipient_alias || null,
        recipient_phone: form.recipient_phone || null, parent_shipment_id: null,
        notes: form.notes || null, items: mappedItems,
      });
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? requestError.message ?? "Shipment gagal dibuat.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal show onHide={submitting ? undefined : onClose} size="lg" centered scrollable>
      <form onSubmit={submit}>
        <Modal.Header closeButton={!submitting}><Modal.Title>Buat Shipment</Modal.Title></Modal.Header>
        <Modal.Body className="admin-shipment__form">
          <p className="text-muted small">Jika memilih user yang diwakili, pembuat kiriman tercatat sebagai user tersebut. Aktor admin tersimpan di audit log.</p>
          {lookupError && <p className="alert alert-warning" role="alert">{lookupError}</p>}
          {error && <p className="alert alert-danger" role="alert">{error}</p>}
          <label>Cari user (untuk pilihan di bawah)<input className="form-control" value={userQuery} onChange={(event) => setUserQuery(event.target.value)} placeholder="Cari nama atau NIK" /></label>
          <label>Dibuat atas nama<select className="form-select" value={form.on_behalf_of_user_id} onChange={(event) => chooseUser("on_behalf_of_user_id", event.target.value)}><option value="">Super Admin sendiri</option>{userOptions.map((user) => <option key={user.id} value={user.id}>{user.name} ({user.employee_id ?? user.id})</option>)}</select></label>
          <div className="admin-shipment__form-row">
            <label>Lokasi asal<select required className="form-select" value={form.origin_location_id} disabled={loadingOptions} onChange={(event) => change("origin_location_id", event.target.value)}><option value="">Pilih lokasi</option>{locations.map((location) => <option value={location.id} key={location.id}>{location.name}</option>)}</select></label>
            <label>Lokasi tujuan<select required className="form-select" value={form.destination_location_id} disabled={loadingOptions} onChange={(event) => change("destination_location_id", event.target.value)}><option value="">Pilih lokasi</option>{locations.filter((location) => location.id !== form.origin_location_id).map((location) => <option value={location.id} key={location.id}>{location.name}</option>)}</select></label>
          </div>
          <div className="admin-shipment__form-row">
            <label>Kategori<select className="form-select" value={form.shipment_category} onChange={(event) => change("shipment_category", event.target.value)}><option value="document">Dokumen</option><option value="goods">Barang</option></select></label>
            <label className="admin-shipment__check"><input type="checkbox" checked={form.is_round_trip} onChange={(event) => change("is_round_trip", event.target.checked)} /> Pulang-pergi</label>
          </div>
          <label>Pengirim terdaftar (opsional)<select className="form-select" value={form.sender_id} onChange={(event) => chooseUser("sender_id", event.target.value)}><option value="">Nama manual</option>{userOptions.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select></label>
          <div className="admin-shipment__form-row"><label>Nama pengirim<input required minLength={2} maxLength={150} className="form-control" value={form.sender_name} onChange={(event) => change("sender_name", event.target.value)} /></label><label>Telepon pengirim<input className="form-control" value={form.sender_phone} onChange={(event) => change("sender_phone", event.target.value)} /></label></div>
          <label>Penerima terdaftar (opsional)<select className="form-select" value={form.recipient_id} onChange={(event) => chooseUser("recipient_id", event.target.value)}><option value="">Nama manual</option>{userOptions.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select></label>
          <div className="admin-shipment__form-row"><label>Nama penerima<input required minLength={2} maxLength={150} className="form-control" value={form.recipient_name} onChange={(event) => change("recipient_name", event.target.value)} /></label><label>Telepon penerima<input className="form-control" value={form.recipient_phone} onChange={(event) => change("recipient_phone", event.target.value)} /></label></div>
          <label>Alias penerima<input className="form-control" value={form.recipient_alias} onChange={(event) => change("recipient_alias", event.target.value)} /></label>
          <label>Catatan<textarea className="form-control" rows={2} value={form.notes} onChange={(event) => change("notes", event.target.value)} /></label>
          <div className="admin-shipment__form-heading"><strong>Item pengiriman</strong><button className="btn btn-outline-primary btn-sm" type="button" onClick={() => setItems((previous) => [...previous, { item_name: "", quantity: 1, description: "", imageFile: null }])}>Tambah item</button></div>
          {items.map((item, index) => <div className="admin-shipment__item" key={index}>
            <div className="admin-shipment__form-row"><label>Nama item #{index + 1}<input required minLength={2} maxLength={200} className="form-control" value={item.item_name} onChange={(event) => changeItem(index, "item_name", event.target.value)} /></label><label>Jumlah<input type="number" className="form-control" min={1} disabled={form.shipment_category === "document"} value={form.shipment_category === "document" ? 1 : item.quantity} onChange={(event) => changeItem(index, "quantity", event.target.value)} /></label></div>
            <label>Deskripsi item<input className="form-control" value={item.description} onChange={(event) => changeItem(index, "description", event.target.value)} /></label>
            <label>Foto item (opsional)<input type="file" accept="image/*" className="form-control" onChange={(event) => changeItem(index, "imageFile", event.target.files?.[0] ?? null)} /></label>
            {items.length > 1 && <button type="button" className="btn btn-link text-danger btn-sm p-0 align-self-start" onClick={() => setItems((previous) => previous.filter((_, position) => position !== index))}>Hapus item ini</button>}
          </div>)}
        </Modal.Body>
        <Modal.Footer><button type="button" className="btn btn-outline-secondary" disabled={submitting} onClick={onClose}>Batal</button><button className="btn btn-primary" type="submit" disabled={submitting || loadingOptions || !!lookupError}>{submitting ? "Menyimpan..." : "Buat Shipment"}</button></Modal.Footer>
      </form>
    </Modal>
  );
}
