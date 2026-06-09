import { useCallback, useState } from "react";
import { Modal } from "react-bootstrap";
import {
  ArrowRightLeft,
  FileText,
  Image as ImageIcon,
  MapPin,
  Package,
  Pencil,
  Plus,
  Trash2,
  UserRound,
  AlertCircle,
  X,
} from "lucide-react";

import SearchSelectField from "@/components/features/user/create-shipment/SearchSelectField";
import { MyButton } from "@/components/ui/MyButton";
import { searchLocationsApi, searchUsersApi } from "@/api/searchService";
import useCreateShipmentStore from "@/stores/createShipmentStore";

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────
function getUserLocationId(user) {
  return (
    user?.default_location_id ||
    user?.defaultLocation?.id ||
    user?.office_location_id ||
    user?.location_id ||
    user?.location?.id ||
    ""
  );
}

function filterUsersByLocation(users, locationId) {
  if (!locationId) return users;
  const hasLocationField = users.some((u) => Boolean(getUserLocationId(u)));
  if (!hasLocationField) return users;
  return users.filter((u) => getUserLocationId(u) === locationId);
}

function getLocationOptionLabel(location) {
  return [location?.name, location?.code].filter(Boolean).join(" - ") || "Lokasi";
}

// ─────────────────────────────────────────────
// ItemTypeRadio
// ─────────────────────────────────────────────
function ItemTypeRadio({ value, checked, icon: Icon, label, onChange }) {
  return (
    <label
      className={`border rounded-3 p-2 d-flex align-items-center gap-2 ${
        checked ? "border-primary bg-primary bg-opacity-10 text-primary" : "bg-white text-secondary"
      }`}
      role="button"
      style={{ transition: "all 0.15s ease", cursor: "pointer", height: "48px" }}
    >
      <input
        type="radio"
        className="form-check-input mt-0 flex-shrink-0"
        checked={checked}
        value={value}
        onChange={() => onChange(value)}
      />
      <Icon size={15} />
      <span className="small fw-semibold">{label}</span>
    </label>
  );
}

// ─────────────────────────────────────────────
// ItemFormModal — dipakai untuk tambah & edit barang
// ─────────────────────────────────────────────
const EMPTY_ITEM = {
  item_name: "",
  item_type: "DOCUMENT",
  description: "",
  image_file: null,
  image_name: "",
  is_round_trip: false,
};

function ItemFormModal({ show, onHide, onSave, initialData = null }) {
  const isEdit = initialData !== null;
  const [form, setForm] = useState(initialData ?? EMPTY_ITEM);
  const [imagePreview, setImagePreview] = useState(initialData?.image_preview || null);

  // Reset form ketika modal dibuka ulang
  const handleShow = () => {
    setForm(initialData ?? EMPTY_ITEM);
    setImagePreview(initialData?.image_preview || null);
  };

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    set("image_file", file);
    set("image_name", file?.name || "");
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setImagePreview(ev.target.result);
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
    }
  };

  const handleRemoveImage = () => {
    set("image_file", null);
    set("image_name", "");
    setImagePreview(null);
  };

  const handleSave = () => {
    if (!form.item_name.trim()) return;
    onSave({ ...form, image_preview: imagePreview });
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide} centered onShow={handleShow} size="lg">
      <Modal.Header className="border-0 pb-0 pt-4 px-4">
        <div className="d-flex align-items-center gap-2">
          <div
            className="rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center"
            style={{ width: 36, height: 36 }}
          >
            <Package size={16} className="text-primary" />
          </div>
          <div>
            <Modal.Title className="fs-6 fw-bold mb-0">
              {isEdit ? "Edit Barang" : "Tambah Barang"}
            </Modal.Title>
            <div className="small text-muted">Isi detail barang yang akan dikirim</div>
          </div>
        </div>
        <button type="button" className="btn-close" onClick={onHide} />
      </Modal.Header>

      <Modal.Body className="px-4 py-3">
        <div className="row g-3">
          {/* Nama barang */}
          <div className="col-12 col-md-6">
            <label htmlFor="item-name" className="form-label fw-semibold small text-secondary mb-1">
              Nama Barang <span className="text-danger">*</span>
            </label>
            <div
              className="d-flex align-items-center bg-white border rounded-3 overflow-hidden"
              style={{
                minHeight: "3rem",
                borderColor: !form.item_name.trim() ? "var(--bs-danger)" : "#dee2e6",
                transition: "border-color 0.15s ease",
              }}
            >
              <input
                id="item-name"
                type="text"
                className="border-0 flex-grow-1 px-3 py-2 bg-transparent"
                style={{ outline: "none", fontSize: "0.875rem" }}
                placeholder="Misal: Dokumen Kontrak A"
                value={form.item_name}
                onChange={(e) => set("item_name", e.target.value)}
              />
            </div>
          </div>

          {/* Tipe barang */}
          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold small text-secondary mb-1">
              Tipe Barang <span className="text-danger">*</span>
            </label>
            <div className="row g-2">
              <div className="col-6">
                <ItemTypeRadio
                  value="DOCUMENT"
                  checked={form.item_type === "DOCUMENT"}
                  icon={FileText}
                  label="Dokumen"
                  onChange={(v) => set("item_type", v)}
                />
              </div>
              <div className="col-6">
                <ItemTypeRadio
                  value="PACKAGE"
                  checked={form.item_type === "PACKAGE"}
                  icon={Package}
                  label="Paket"
                  onChange={(v) => set("item_type", v)}
                />
              </div>
            </div>
          </div>

          {/* Deskripsi */}
          <div className="col-12">
            <label
              htmlFor="item-description"
              className="form-label fw-semibold small text-secondary mb-1"
            >
              Deskripsi
            </label>
            <div
              className="d-flex align-items-center bg-white border rounded-3 overflow-hidden"
              style={{ minHeight: "3rem", borderColor: "#dee2e6" }}
            >
              <input
                id="item-description"
                type="text"
                className="border-0 flex-grow-1 px-3 py-2 bg-transparent"
                style={{ outline: "none", fontSize: "0.875rem" }}
                placeholder="Misal: Dokumen kontrak asli 3 lembar"
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
              />
            </div>
          </div>

          {/* Upload foto */}
          <div className="col-12 col-md-7">
            <label className="form-label fw-semibold small text-secondary mb-1">
              Foto Barang <span className="text-muted fw-normal">(opsional)</span>
            </label>

            {imagePreview ? (
              <div className="position-relative d-inline-block">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="rounded-3 border object-fit-cover"
                  style={{ width: "100%", maxWidth: 200, height: 130 }}
                />
                <button
                  type="button"
                  className="btn btn-sm btn-danger position-absolute top-0 end-0 rounded-circle p-0 d-flex align-items-center justify-content-center"
                  style={{ width: 22, height: 22, transform: "translate(40%, -40%)" }}
                  onClick={handleRemoveImage}
                >
                  <X size={12} />
                </button>
                <div className="small text-muted mt-1 text-truncate" style={{ maxWidth: 200 }}>
                  {form.image_name}
                </div>
              </div>
            ) : (
              <div
                className="border rounded-3 d-flex flex-column align-items-center justify-content-center text-center p-3 position-relative"
                style={{
                  minHeight: "3rem",
                  height: 110,
                  borderStyle: "dashed",
                  borderColor: "#dee2e6",
                  cursor: "pointer",
                  transition: "border-color 0.15s, background 0.15s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--bs-primary)";
                  e.currentTarget.style.background = "#f0f4ff";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#dee2e6";
                  e.currentTarget.style.background = "white";
                }}
              >
                <ImageIcon size={20} className="text-muted mb-1" />
                <div className="small text-muted">Klik untuk pilih gambar</div>
                <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                  JPG, PNG, max 5MB
                </div>
                <input
                  type="file"
                  className="position-absolute top-0 start-0 w-100 h-100 opacity-0"
                  accept="image/*"
                  style={{ cursor: "pointer" }}
                  onChange={handleImageChange}
                />
              </div>
            )}
          </div>

          {/* Round trip */}
          <div className="col-12 col-md-5">
            <label className="form-label fw-semibold small text-secondary mb-1 d-block">
              Opsi Pengiriman
            </label>
            <label
              className={`border rounded-3 d-flex align-items-start gap-2 ${
                form.is_round_trip ? "border-warning bg-warning bg-opacity-10" : "bg-white border"
              }`}
              role="button"
              style={{
                minHeight: "3rem",
                height: 110,
                padding: "0.625rem 0.75rem",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              <input
                type="checkbox"
                className="form-check-input mt-1 flex-shrink-0"
                checked={Boolean(form.is_round_trip)}
                onChange={(e) => set("is_round_trip", e.target.checked)}
              />
              <div>
                <div className="fw-semibold small d-flex align-items-center gap-1">
                  <ArrowRightLeft size={13} className="text-warning" />
                  Round Trip
                </div>
                <div className="text-secondary" style={{ fontSize: "0.75rem" }}>
                  Barang perlu kembali ke pengirim
                </div>
              </div>
            </label>
          </div>
        </div>
      </Modal.Body>

      <Modal.Footer className="border-0 px-4 pb-4 pt-2 gap-2">
        <button
          type="button"
          className="btn btn-light border rounded-3 px-4 fw-semibold small"
          onClick={onHide}
        >
          Batal
        </button>
        <MyButton className="w-auto px-4" onClick={handleSave} disabled={!form.item_name.trim()}>
          {isEdit ? "Simpan Perubahan" : "Tambah Barang"}
        </MyButton>
      </Modal.Footer>
    </Modal>
  );
}

// ─────────────────────────────────────────────
// ItemRow — baris di daftar barang
// ─────────────────────────────────────────────
function ItemRow({ item, itemIndex, routeIndex, recipientIndex, totalItems, onEdit }) {
  const { removeItem } = useCreateShipmentStore();

  return (
    <div className="d-flex align-items-center gap-3 px-3 py-2 border rounded-3 bg-white">
      {/* Preview gambar / icon fallback */}
      <div
        className="rounded-2 border bg-light d-flex align-items-center justify-content-center flex-shrink-0 overflow-hidden"
        style={{ width: 44, height: 44 }}
      >
        {item.image_preview ? (
          <img
            src={item.image_preview}
            alt={item.item_name}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : item.item_type === "DOCUMENT" ? (
          <FileText size={18} className="text-primary" />
        ) : (
          <Package size={18} className="text-primary" />
        )}
      </div>

      {/* Info barang */}
      <div className="flex-grow-1 min-width-0">
        <div className="fw-semibold small text-truncate">
          {item.item_name || <span className="text-muted fst-italic">Nama belum diisi</span>}
        </div>
        <div className="d-flex align-items-center gap-2 mt-1 flex-wrap">
          <span
            className={`badge rounded-pill fw-normal ${
              item.item_type === "DOCUMENT"
                ? "bg-primary bg-opacity-10 text-primary"
                : "bg-warning bg-opacity-10 text-warning-emphasis"
            }`}
            style={{ fontSize: "0.68rem" }}
          >
            {item.item_type === "DOCUMENT" ? "Dokumen" : "Paket"}
          </span>
          {item.is_round_trip && (
            <span
              className="badge rounded-pill bg-warning bg-opacity-10 text-warning-emphasis fw-normal d-flex align-items-center gap-1"
              style={{ fontSize: "0.68rem" }}
            >
              <ArrowRightLeft size={10} /> Round Trip
            </span>
          )}
          {item.description && (
            <span className="text-muted text-truncate" style={{ fontSize: "0.75rem" }}>
              {item.description}
            </span>
          )}
        </div>
      </div>

      {/* Aksi */}
      <div className="d-flex align-items-center gap-1 flex-shrink-0">
        <button
          type="button"
          className="btn btn-sm btn-link text-primary p-1 d-flex align-items-center text-decoration-none"
          onClick={() => onEdit(itemIndex)}
          title="Edit barang"
        >
          <Pencil size={14} />
        </button>
        <button
          type="button"
          className="btn btn-sm btn-link text-danger p-1 d-flex align-items-center text-decoration-none"
          onClick={() => removeItem(routeIndex, recipientIndex, itemIndex)}
          disabled={totalItems <= 1}
          title="Hapus barang"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// RecipientCard
// ─────────────────────────────────────────────
function RecipientCard({
  recipient,
  recipientIndex,
  routeIndex,
  totalRecipients,
  loadUsersByLocation,
  officeLocationId,
}) {
  const { removeRecipient, updateRecipient, setRecipientUser, addItem, updateItem } =
    useCreateShipmentStore();

  const [itemModal, setItemModal] = useState({ show: false, editIndex: null });

  const openAdd = () => setItemModal({ show: true, editIndex: null });
  const openEdit = (idx) => setItemModal({ show: true, editIndex: idx });
  const closeModal = () => setItemModal({ show: false, editIndex: null });

  const handleSaveItem = (data) => {
    const items = recipient.items || [];
    if (itemModal.editIndex !== null) {
      // Edit: update tiap field
      Object.entries(data).forEach(([key, val]) =>
        updateItem(routeIndex, recipientIndex, itemModal.editIndex, key, val),
      );
    } else {
      // Tambah: addItem dulu baru update field-nya
      const newIndex = items.length;
      addItem(routeIndex, recipientIndex);
      // Pakai setTimeout supaya state store sudah terupdate
      setTimeout(() => {
        Object.entries(data).forEach(([key, val]) =>
          updateItem(routeIndex, recipientIndex, newIndex, key, val),
        );
      }, 0);
    }
  };

  const editingItem =
    itemModal.editIndex !== null ? (recipient.items || [])[itemModal.editIndex] : null;

  return (
    <>
      <div className="border rounded-3 overflow-hidden">
        {/* Header penerima */}
        <div className="d-flex justify-content-between align-items-center px-3 py-2 bg-white border-bottom">
          <div className="fw-semibold small d-flex align-items-center gap-2 text-primary">
            <UserRound size={15} />
            Penerima {recipientIndex + 1}
          </div>
          <button
            type="button"
            className="btn btn-sm btn-link text-danger p-0 d-flex align-items-center gap-1 text-decoration-none"
            onClick={() => removeRecipient(routeIndex, recipientIndex)}
            disabled={totalRecipients <= 1}
          >
            <Trash2 size={13} />
            <span className="small">Hapus</span>
          </button>
        </div>

        {/* Body penerima */}
        <div className="p-3 bg-light">
          <div className="row g-3 mb-3">
            <div className="col-12 col-lg-7">
              <SearchSelectField
                label="Nama Penerima"
                placeholder="Ketik nama penerima..."
                valueLabel={recipient.recipient_name}
                loadOptions={(q) => loadUsersByLocation(q, officeLocationId)}
                onSelect={(sel) => setRecipientUser(routeIndex, recipientIndex, sel)}
                onClear={() => setRecipientUser(routeIndex, recipientIndex, null)}
                minQueryLength={2}
                disabled={!officeLocationId}
                helperText={
                  officeLocationId ? "Pilih dari daftar pengguna terdaftar." : "Pilih lokasi dulu."
                }
                emptyText="Penerima tidak ditemukan di lokasi ini."
              />
            </div>
            <div className="col-12 col-lg-5">
              <label className="form-label fw-semibold small text-secondary mb-1">
                Ruangan / Catatan
              </label>
              <div
                className="d-flex align-items-center bg-white border rounded-3 overflow-hidden"
                style={{ minHeight: "3rem", borderColor: "#dee2e6" }}
              >
                <input
                  type="text"
                  className="border-0 flex-grow-1 px-3 py-2 bg-transparent small"
                  style={{ outline: "none", fontSize: "0.875rem" }}
                  placeholder="Misal: Ruang IT lantai 2"
                  value={recipient.notes || ""}
                  onChange={(e) =>
                    updateRecipient(routeIndex, recipientIndex, "notes", e.target.value)
                  }
                />
              </div>
            </div>
          </div>

          {/* Daftar barang */}
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="small fw-bold text-dark">
              Barang
              <span
                className="badge bg-secondary bg-opacity-10 text-secondary fw-normal ms-1 rounded-pill"
                style={{ fontSize: "0.68rem" }}
              >
                {(recipient.items || []).length}
              </span>
            </span>
            <button
              type="button"
              className="btn btn-sm btn-outline-primary rounded-3 d-flex align-items-center gap-1 py-1 fw-semibold"
              onClick={openAdd}
              style={{ fontSize: "0.78rem" }}
            >
              <Plus size={13} /> Tambah Barang
            </button>
          </div>

          <div className="d-flex flex-column gap-2">
            {(recipient.items || []).length === 0 ? (
              <div
                className="text-center py-4 rounded-3 border border-dashed"
                style={{ borderColor: "#ced4da", background: "#f8f9fb" }}
              >
                <Package size={20} className="text-muted mb-1" />
                <div className="small text-muted">Belum ada barang.</div>
                <div className="small text-danger fw-semibold">Barang wajib diisi.</div>
              </div>
            ) : (
              (recipient.items || []).map((item, itemIndex) => (
                <ItemRow
                  key={item.temp_id || itemIndex}
                  item={item}
                  itemIndex={itemIndex}
                  routeIndex={routeIndex}
                  recipientIndex={recipientIndex}
                  totalItems={(recipient.items || []).length}
                  onEdit={openEdit}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modal tambah / edit barang */}
      <ItemFormModal
        show={itemModal.show}
        onHide={closeModal}
        onSave={handleSaveItem}
        initialData={editingItem}
      />
    </>
  );
}

// ─────────────────────────────────────────────
// RouteCard
// ─────────────────────────────────────────────
function RouteCard({ route, routeIndex, loadLocations, loadUsersByLocation }) {
  const { removeRoute, setRouteLocation, addRecipient } = useCreateShipmentStore();
  const [editingLocation, setEditingLocation] = useState(!route.office_location_id);

  const handleSelectLocation = (selected) => {
    setRouteLocation(routeIndex, selected);
    setEditingLocation(false);
  };

  const handleClearLocation = () => {
    setRouteLocation(routeIndex, null);
    setEditingLocation(true);
  };

  return (
    <article className="border rounded-4 bg-white overflow-hidden shadow-sm">
      {/* Header destinasi */}
      <div
        className="d-flex justify-content-between align-items-center px-4 py-3 border-bottom"
        style={{ background: "linear-gradient(135deg, #f0f4ff 0%, #f8f9ff 100%)" }}
      >
        <div className="d-flex align-items-center gap-3">
          <div
            className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
            style={{ width: 32, height: 32, fontSize: "0.85rem" }}
          >
            {routeIndex + 1}
          </div>
          <div>
            <div className="fw-bold text-dark" style={{ fontSize: "0.9rem" }}>
              {route.location_name || (
                <span className="text-muted fst-italic fw-normal">Lokasi belum dipilih</span>
              )}
            </div>
            <div className="small text-muted d-flex align-items-center gap-1">
              <MapPin size={11} />
              Destinasi {routeIndex + 1}
            </div>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          {/* Tombol edit lokasi — hanya muncul kalau lokasi sudah dipilih */}
          {route.office_location_id && (
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary border-0 d-flex align-items-center gap-1 rounded-3"
              onClick={() => setEditingLocation((v) => !v)}
              style={{ fontSize: "0.78rem" }}
            >
              <Pencil size={13} />
              <span className="d-none d-sm-inline">
                {editingLocation ? "Batal" : "Ganti Lokasi"}
              </span>
            </button>
          )}
          <button
            type="button"
            className="btn btn-sm btn-outline-danger border-0 d-flex align-items-center gap-1 rounded-3"
            onClick={() => removeRoute(routeIndex)}
            style={{ fontSize: "0.78rem" }}
          >
            <Trash2 size={14} />
            <span className="d-none d-sm-inline">Hapus</span>
          </button>
        </div>
      </div>

      {/* Body destinasi */}
      <div className="p-3 p-lg-4">
        {/* Search lokasi — tampil saat belum dipilih atau sedang diedit */}
        {editingLocation && (
          <div className="mb-4">
            <SearchSelectField
              label="Lokasi Kantor Tujuan"
              placeholder="Ketik nama/kode lokasi, contoh: Sentul"
              valueLabel={route.location_name}
              loadOptions={loadLocations}
              onSelect={handleSelectLocation}
              onClear={handleClearLocation}
              minQueryLength={1}
              emptyText="Lokasi tidak ditemukan."
            />
          </div>
        )}

        {/* Warning jika lokasi belum dipilih */}
        {!route.office_location_id && (
          <div className="d-flex align-items-start gap-2 rounded-3 p-3 mb-4 border border-warning-subtle bg-warning bg-opacity-10">
            <AlertCircle size={16} className="text-warning mt-1 flex-shrink-0" />
            <p className="small mb-0 text-dark">
              Pilih lokasi kantor tujuan dulu sebelum menambahkan penerima.
            </p>
          </div>
        )}

        {/* Penerima & Barang — hanya tampil setelah lokasi dipilih */}
        {route.office_location_id && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 className="fs-6 fw-bold mb-0 text-dark">
                Penerima & Barang
                <span
                  className="badge bg-secondary bg-opacity-10 text-secondary fw-normal ms-2 rounded-pill"
                  style={{ fontSize: "0.72rem" }}
                >
                  {(route.recipients || []).length} penerima
                </span>
              </h4>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary rounded-3 d-flex align-items-center gap-1 fw-semibold"
                onClick={() => addRecipient(routeIndex)}
                style={{ fontSize: "0.82rem" }}
              >
                <Plus size={14} /> Tambah Penerima
              </button>
            </div>

            <div className="d-flex flex-column gap-3">
              {(route.recipients || []).map((recipient, recipientIndex) => (
                <RecipientCard
                  key={recipient.temp_id || recipientIndex}
                  recipient={recipient}
                  recipientIndex={recipientIndex}
                  routeIndex={routeIndex}
                  totalRecipients={(route.recipients || []).length}
                  loadUsersByLocation={loadUsersByLocation}
                  officeLocationId={route.office_location_id}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </article>
  );
}

// ─────────────────────────────────────────────
// StepRoutes (root)
// ─────────────────────────────────────────────
export default function StepRoutes() {
  const { routes, addRoute } = useCreateShipmentStore();

  const loadLocations = useCallback(async (query) => {
    const response = await searchLocationsApi(query);
    return (response.data || []).map((location) => ({
      value: location.id,
      label: getLocationOptionLabel(location),
      description: location.address || location.department || location.building || "Lokasi kantor",
      id: location.id,
      name: location.name,
      code: location.code,
      address: location.address,
      raw: location,
    }));
  }, []);

  const loadUsersByLocation = useCallback(async (query, locationId) => {
    const response = await searchUsersApi(query, { office_location_id: locationId });
    const users = filterUsersByLocation(response.data || [], locationId);
    return users.map((user) => ({
      value: user.id,
      label: user.fullname,
      description: [user.email, user.phone, user.position?.name].filter(Boolean).join(" • "),
      id: user.id,
      fullname: user.fullname,
      email: user.email,
      phone: user.phone,
      raw: user,
    }));
  }, []);

  return (
    <section className="animate__animated animate__fadeIn">
      {/* Page header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="h4 fw-bold mb-1">Destinasi Pengiriman</h2>
          <p className="text-secondary small mb-0">
            Tambahkan satu atau lebih lokasi tujuan, lalu tentukan penerima dan barang di tiap
            lokasi.
          </p>
        </div>
        <MyButton
          className="d-inline-flex align-items-center justify-content-center gap-2 w-auto flex-shrink-0"
          onClick={addRoute}
        >
          <Plus size={16} />
          Tambah Destinasi
        </MyButton>
      </div>

      {/* Empty state */}
      {routes.length === 0 && (
        <div
          className="text-center py-5 px-4 rounded-4 border border-2"
          style={{ borderStyle: "dashed", borderColor: "#d0d7e3", background: "#f8f9fb" }}
        >
          <div
            className="rounded-circle bg-primary bg-opacity-10 d-inline-flex align-items-center justify-content-center mb-3"
            style={{ width: 56, height: 56 }}
          >
            <MapPin size={24} className="text-primary" />
          </div>
          <div className="fw-bold text-dark mb-1">Belum ada destinasi</div>
          <div className="small text-muted mb-3">
            Mulai dengan menambahkan lokasi tujuan pengiriman.
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm rounded-3 d-inline-flex align-items-center gap-1 px-4"
            onClick={addRoute}
          >
            <Plus size={15} /> Tambah Destinasi Pertama
          </button>
        </div>
      )}

      {/* Daftar destinasi */}
      <div className="d-flex flex-column gap-4">
        {routes.map((route, routeIndex) => (
          <RouteCard
            key={route.temp_id || routeIndex}
            route={route}
            routeIndex={routeIndex}
            loadLocations={loadLocations}
            loadUsersByLocation={loadUsersByLocation}
          />
        ))}
      </div>
    </section>
  );
}
