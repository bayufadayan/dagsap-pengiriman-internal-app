import { useState } from "react";
import Modal from "react-bootstrap/Modal";

import { createAdminLocation, updateAdminLocation } from "../api/adminMasterApi";

export default function AdminLocationFormModal({ location, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: location?.name ?? "",
    code: location?.code ?? "",
    type: location?.type ?? "office",
    access_type: location?.access_type ?? "standard",
    operation_mode: location?.operation_mode ?? "standard",
    pickup_method: location?.pickup_method ?? "driver_self_service",
    area: location?.area ?? "",
    city: location?.city ?? "",
    address: location?.address ?? "",
    phone: location?.phone ?? "",
    is_active: location?.is_active ?? true,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  function setField(name, value) {
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function save(event) {
    event.preventDefault();
    setIsSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        area: form.area.trim() || null,
        city: form.city.trim() || null,
        address: form.address.trim() || null,
        phone: form.phone.trim() || null,
      };
      if (location) await updateAdminLocation(location.id, payload);
      else await createAdminLocation(payload);
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Lokasi gagal disimpan.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal show onHide={onClose} centered size="lg" backdrop="static">
      <form onSubmit={save}>
        <Modal.Header closeButton><Modal.Title>{location ? "Edit Lokasi" : "Tambah Lokasi"}</Modal.Title></Modal.Header>
        <Modal.Body>
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          <div className="row g-3">
            <div className="col-md-7">
              <label className="form-label" htmlFor="admin-location-name">Nama lokasi *</label>
              <input id="admin-location-name" className="form-control" required maxLength={150} value={form.name} onChange={(event) => setField("name", event.target.value)} />
            </div>
            <div className="col-md-5">
              <label className="form-label" htmlFor="admin-location-code">Kode lokasi</label>
              <input id="admin-location-code" className="form-control" required={Boolean(location)} maxLength={50} placeholder="Otomatis jika kosong" value={form.code} onChange={(event) => setField("code", event.target.value)} />
            </div>
            {[
              ["type", "Tipe lokasi", [["office", "Office"], ["factory", "Factory"], ["other", "Other"]]],
              ["access_type", "Jenis akses", [["standard", "Standard"], ["executive", "Executive"]]],
              ["operation_mode", "Mode operasional", [["standard", "Standard"], ["pic_less", "PIC-less"]]],
              ["pickup_method", "Metode pickup", [["driver_self_service", "Driver self-service"], ["pic_assigned", "PIC assigned"]]],
            ].map(([field, label, options]) => (
              <div className="col-sm-6" key={field}>
                <label className="form-label" htmlFor={`admin-location-${field}`}>{label}</label>
                <select id={`admin-location-${field}`} className="form-select" value={form[field]} onChange={(event) => setField(field, event.target.value)}>
                  {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                </select>
              </div>
            ))}
            {[["area", "Area"], ["city", "Kota/Kabupaten"]].map(([field, label]) => (
              <div className="col-sm-6" key={field}>
                <label className="form-label" htmlFor={`admin-location-${field}`}>{label}</label>
                <input id={`admin-location-${field}`} className="form-control" maxLength={150} value={form[field]} onChange={(event) => setField(field, event.target.value)} />
              </div>
            ))}
            <div className="col-md-7">
              <label className="form-label" htmlFor="admin-location-address">Alamat</label>
              <textarea id="admin-location-address" rows={2} className="form-control" value={form.address} onChange={(event) => setField("address", event.target.value)} />
            </div>
            <div className="col-md-5">
              <label className="form-label" htmlFor="admin-location-phone">Telepon</label>
              <input id="admin-location-phone" className="form-control" maxLength={30} value={form.phone} onChange={(event) => setField("phone", event.target.value)} />
            </div>
            <div className="col-12">
              <label className="form-check-label d-flex align-items-center gap-2">
                <input className="form-check-input m-0" type="checkbox" checked={form.is_active} onChange={(event) => setField("is_active", event.target.checked)} />Lokasi aktif
              </label>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={isSaving}>Batal</button>
          <button type="submit" className="btn btn-primary" disabled={isSaving}>{isSaving ? "Menyimpan..." : "Simpan lokasi"}</button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
