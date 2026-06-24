import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeftRight,
  CheckCircle2,
  Edit3,
  FileImage,
  Loader2,
  MapPin,
  PackagePlus,
  Plus,
  Search,
  Send,
  Trash2,
  Upload,
  UserRound,
  X,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";

import { NAV_ITEMS_USER } from "@/lib/constants/navUser";

import useAuthStore from "@/stores/authStore";
import { useLocationSearchQuery } from "@/features/locations/hooks/useLocationQueries";
import { useUserSearchQuery } from "@/features/users/hooks/useUserQueries";
import { useUploadImagesMutation } from "@/features/uploads/hooks/useUploadMutations";
import { useCreateShipmentMutation } from "@/features/shipments/hooks/useShipmentMutations";

// useUserSearchQuery aslinya butuh (query, location_id, role). SearchSelect generik
// di halaman ini hanya memanggil dengan (keyword), jadi dibungkus supaya cocok
// tanpa perlu mengubah hook/api penerima yang sudah ada.
function useRecipientSearchQuery(keyword) {
  return useUserSearchQuery(keyword, undefined, undefined);
}

function generateFieldName() {
  const today = new Date();
  const datePart = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}${String(
    today.getDate(),
  ).padStart(2, "0")}`;
  const randomPart = Math.random().toString(36).slice(2, 8);

  return `item-${datePart}-${randomPart}`;
}

function createEmptyItem() {
  return {
    id: crypto.randomUUID(),
    fieldName: generateFieldName(),
    item_name: "",
    quantity: 1,
    description: "",
    imageFile: null,
    imagePreviewUrl: "",
  };
}

function SoftCard({ children, className = "", style }) {
  return (
    <div
      className={`kpi-card ${className}`}
      style={{
        padding: "1.15rem",
        borderRadius: 8,
        border: "1px solid var(--airmail-pale)",
        boxShadow: "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function SectionTitle({ icon: Icon, title, description }) {
  return (
    <div className="d-flex align-items-start gap-2 mb-3">
      <div
        className="d-flex align-items-center justify-content-center flex-shrink-0"
        style={{
          width: 34,
          height: 34,
          borderRadius: 6,
          backgroundColor: "var(--airmail-pale)",
          color: "var(--airmail-ink)",
        }}
      >
        <Icon size={17} strokeWidth={2.1} />
      </div>

      <div>
        <h2
          className="header-font fw-bold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}
        >
          {title}
        </h2>
        {description && (
          <p
            className="body-font mb-0"
            style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
          >
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

function FieldLabel({ children }) {
  return (
    <label
      className="body-font fw-semibold mb-1"
      style={{ color: "var(--airmail-ink)", fontSize: "0.78rem" }}
    >
      {children}
    </label>
  );
}

function TextInput({ style, ...props }) {
  return (
    <input
      {...props}
      className="form-control body-font"
      style={{
        minHeight: 44,
        borderRadius: 6,
        borderColor: "var(--airmail-pale)",
        color: "var(--airmail-ink)",
        fontSize: "0.86rem",
        boxShadow: "none",
        ...style,
      }}
    />
  );
}

function TextArea({ style, ...props }) {
  return (
    <textarea
      {...props}
      className="form-control body-font"
      style={{
        minHeight: 98,
        borderRadius: 6,
        borderColor: "var(--airmail-pale)",
        color: "var(--airmail-ink)",
        fontSize: "0.86rem",
        boxShadow: "none",
        resize: "vertical",
        ...style,
      }}
    />
  );
}

/**
 * SearchSelect generik yang disambungkan ke React Query.
 * `useSearchQuery` harus berbentuk hook (keyword) => { data, isFetching }
 * dan setiap opsi minimal punya { id, name }.
 */
function SearchSelect({
  label,
  placeholder,
  useSearchQuery,
  selectedOption,
  onChange,
  getSubtitle = (item) => item.location || item.address || "Tidak ada detail",
}) {
  const [keyword, setKeyword] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const { data: options = [], isFetching } = useSearchQuery(keyword);

  return (
    <div className="position-relative">
      <FieldLabel>{label}</FieldLabel>

      <div
        className="d-flex align-items-center gap-2"
        style={{
          border: "1px solid var(--airmail-pale)",
          borderRadius: 6,
          minHeight: 44,
          padding: "0 0.75rem",
          backgroundColor: "#fff",
        }}
      >
        <Search size={16} color="var(--airmail-ink)" style={{ opacity: 0.55 }} />
        <input
          type="text"
          value={isOpen ? keyword : selectedOption?.name || ""}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            setKeyword(event.target.value);
            setIsOpen(true);
          }}
          placeholder={placeholder}
          className="border-0 outline-0 body-font flex-grow-1"
          style={{
            color: "var(--airmail-ink)",
            fontSize: "0.86rem",
            minWidth: 0,
            boxShadow: "none",
          }}
        />
        {isFetching && <Loader2 size={15} className="spinner-border-sm" style={{ opacity: 0.5 }} />}
      </div>

      {isOpen && (
        <div
          className="position-absolute w-100 bg-white"
          style={{
            top: "calc(100% + 6px)",
            left: 0,
            zIndex: 20,
            border: "1px solid var(--airmail-pale)",
            borderRadius: 8,
            overflow: "hidden",
            boxShadow: "0 10px 30px rgba(26,43,76,0.08)",
            maxHeight: 260,
            overflowY: "auto",
          }}
        >
          {options.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onChange(item);
                setKeyword("");
                setIsOpen(false);
              }}
              className="w-100 border-0 bg-white text-start"
              style={{
                padding: "0.75rem 0.9rem",
                color: "var(--airmail-ink)",
                borderBottom: "1px solid var(--airmail-pale)",
              }}
            >
              <div className="body-font fw-semibold" style={{ fontSize: "0.84rem" }}>
                {item.name}
              </div>
              <div className="body-font" style={{ fontSize: "0.76rem", opacity: 0.58 }}>
                {getSubtitle(item)}
              </div>
            </button>
          ))}

          {!isFetching && keyword && options.length === 0 && (
            <div
              className="body-font"
              style={{ padding: "0.8rem 0.9rem", color: "var(--airmail-ink)", opacity: 0.6 }}
            >
              Data tidak ditemukan
            </div>
          )}

          {!keyword && (
            <div
              className="body-font"
              style={{ padding: "0.8rem 0.9rem", color: "var(--airmail-ink)", opacity: 0.5 }}
            >
              Ketik untuk mencari...
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ItemModal({ initialItem, onSave, onClose }) {
  const [itemName, setItemName] = useState(initialItem.item_name);
  const [quantity, setQuantity] = useState(initialItem.quantity);
  const [description, setDescription] = useState(initialItem.description);
  const [imageFile, setImageFile] = useState(initialItem.imageFile);
  const [imagePreviewUrl, setImagePreviewUrl] = useState(initialItem.imagePreviewUrl);

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
  }

  function handleSave() {
    if (!itemName.trim()) return;

    onSave({
      ...initialItem,
      item_name: itemName.trim(),
      quantity: Number(quantity) || 1,
      description: description.trim(),
      imageFile,
      imagePreviewUrl,
    });
  }

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-end align-items-md-center justify-content-center"
      style={{
        backgroundColor: "rgba(26,43,76,0.28)",
        zIndex: 1050,
        padding: "1rem",
      }}
    >
      <div
        className="bg-white w-100"
        style={{
          maxWidth: 620,
          borderRadius: 10,
          border: "1px solid var(--airmail-pale)",
          overflow: "hidden",
        }}
      >
        <div className="airmail-stripe" style={{ height: 6 }} />

        <div className="p-3 p-md-4">
          <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
            <SectionTitle
              icon={PackagePlus}
              title="Tambah Barang"
              description="Foto akan diupload saat request dikirim."
            />

            <button
              type="button"
              onClick={onClose}
              className="btn d-flex align-items-center justify-content-center"
              style={{
                width: 34,
                height: 34,
                borderRadius: 6,
                border: "1px solid var(--airmail-pale)",
                color: "var(--airmail-ink)",
              }}
            >
              <X size={16} />
            </button>
          </div>

          <div className="row g-3">
            <div className="col-12 col-md-8">
              <FieldLabel>Nama Barang</FieldLabel>
              <TextInput
                value={itemName}
                onChange={(event) => setItemName(event.target.value)}
                placeholder="Contoh: Dokumen Kontrak Konsumen Deposit"
              />
            </div>

            <div className="col-12 col-md-4">
              <FieldLabel>Jumlah</FieldLabel>
              <TextInput
                type="number"
                min="1"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
              />
            </div>

            <div className="col-12">
              <FieldLabel>Keterangan</FieldLabel>
              <TextArea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Contoh: Map coklat, perlu ditandatangani, dokumen rahasia, dll."
              />
            </div>

            <div className="col-12">
              <FieldLabel>Foto / Upload File</FieldLabel>
              <label
                className="d-flex align-items-center justify-content-between gap-3"
                style={{
                  border: "1px dashed var(--airmail-mid)",
                  backgroundColor: "#fff",
                  borderRadius: 8,
                  padding: "0.9rem",
                  cursor: "pointer",
                }}
              >
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 8,
                      backgroundColor: "var(--airmail-pale)",
                      color: "var(--airmail-ink)",
                      overflow: "hidden",
                    }}
                  >
                    {imagePreviewUrl ? (
                      <img
                        src={imagePreviewUrl}
                        alt="Preview"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      <FileImage size={19} />
                    )}
                  </div>

                  <div>
                    <p
                      className="body-font fw-semibold mb-1"
                      style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                    >
                      {imageFile ? imageFile.name : "Upload foto barang"}
                    </p>
                    <p
                      className="body-font mb-0"
                      style={{
                        color: "var(--airmail-ink)",
                        opacity: 0.58,
                        fontSize: "0.76rem",
                      }}
                    >
                      JPG, PNG, atau WEBP
                    </p>
                  </div>
                </div>

                <Upload size={18} color="var(--airmail-mid)" />
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  className="d-none"
                  onChange={handleFileChange}
                />
              </label>
            </div>
          </div>

          <div className="d-flex flex-column flex-md-row gap-2 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn fw-semibold w-100"
              style={{
                border: "1px solid var(--airmail-pale)",
                color: "var(--airmail-ink)",
                borderRadius: 6,
                minHeight: 46,
              }}
            >
              Batal
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={!itemName.trim()}
              className="btn fw-semibold w-100"
              style={{
                backgroundColor: "var(--airmail-mid)",
                color: "var(--airmail-white)",
                borderRadius: 6,
                border: "none",
                minHeight: 46,
                opacity: !itemName.trim() ? 0.6 : 1,
              }}
            >
              Simpan Barang
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CreateShipmentPage() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((state) => state.user);

  const [isRoundTrip, setIsRoundTrip] = useState(true);
  const [isOriginEditable, setIsOriginEditable] = useState(false);
  const [overrideOrigin, setOverrideOrigin] = useState(null);
  const [destination, setDestination] = useState(null);
  const [recipient, setRecipient] = useState(null);
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [formError, setFormError] = useState("");

  const originLocationName = overrideOrigin?.name || currentUser?.location?.name || "-";

  const uploadImagesMutation = useUploadImagesMutation();
  const createShipmentMutation = useCreateShipmentMutation({
    onSuccess: (response) => {
      const newId = response?.data?.id || response?.id;
      navigate(newId ? `user/shipments/${newId}` : "user/shipments");
    },
  });

  const isSubmitting = uploadImagesMutation.isPending || createShipmentMutation.isPending;

  const itemsWithPhoto = useMemo(() => items.filter((item) => item.imageFile), [items]);

  function openAddItemModal() {
    setEditingItem(createEmptyItem());
  }

  function openEditItemModal(item) {
    setEditingItem(item);
  }

  function handleSaveItem(updatedItem) {
    setItems((current) => {
      const exists = current.some((item) => item.id === updatedItem.id);
      if (exists) {
        return current.map((item) => (item.id === updatedItem.id ? updatedItem : item));
      }
      return [...current, updatedItem];
    });
    setEditingItem(null);
  }

  function removeItem(itemId) {
    setItems((current) => current.filter((item) => item.id !== itemId));
  }

  function validateForm() {
    if (!destination) return "Pilih lokasi tujuan terlebih dahulu.";
    if (!recipient) return "Pilih penerima terlebih dahulu.";
    if (items.length === 0) return "Tambahkan minimal satu barang.";
    return "";
  }

  async function handleSubmit() {
    const validationError = validateForm();
    if (validationError) {
      setFormError(validationError);
      return;
    }
    setFormError("");

    try {
      // 1. Upload semua foto item (jika ada) dalam satu request.
      let uploadedUrls = {};
      if (itemsWithPhoto.length > 0) {
        const fileMap = {};
        itemsWithPhoto.forEach((item) => {
          fileMap[item.fieldName] = item.imageFile;
        });
        uploadedUrls = await uploadImagesMutation.mutateAsync(fileMap);
      }

      // 2. Susun payload shipment dengan img_item_url hasil upload.
      const payload = {
        sender_id: currentUser.id,
        sender_name: currentUser.name,
        sender_phone: currentUser.phone,
        recipient_id: recipient.id,
        recipient_name: recipient.name,
        recipient_phone: recipient.phone,
        origin_location_id: currentUser.location.id,
        destination_location_id: destination.id,
        is_round_trip: isRoundTrip,
        notes: notes.trim() || null,
        items: items.map((item) => ({
          item_name: item.item_name,
          quantity: item.quantity,
          description: item.description || null,
          img_item_url: uploadedUrls[item.fieldName] || "",
        })),
      };

      console.log(currentUser);

      await createShipmentMutation.mutateAsync(payload);
    } catch (error) {
      setFormError(error?.response?.data?.message || "Gagal mengirim request. Silakan coba lagi.");
    }
  }

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="px-3 pt-4 pb-2 d-md-none">
          <Greeting />
        </div>

        <div className="px-3 px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <p
                className="body-font mb-1"
                style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}
              >
                Buat permintaan baru
              </p>
              <h1
                className="header-font fw-bold mb-0"
                style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
              >
                Create Shipment
              </h1>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="btn d-none d-md-flex align-items-center justify-content-center gap-2 fw-semibold"
              style={{
                backgroundColor: "var(--airmail-mid)",
                color: "var(--airmail-white)",
                borderRadius: 6,
                border: "none",
                padding: "0.7rem 1.15rem",
                fontSize: "0.86rem",
                opacity: isSubmitting ? 0.7 : 1,
              }}
            >
              {isSubmitting ? <Loader2 size={16} className="spin" /> : <Send size={16} />}
              {isSubmitting ? "Mengirim..." : "Kirim Request"}
            </button>
          </div>

          {formError && (
            <div
              className="body-font mb-4"
              style={{
                color: "#c8482a",
                backgroundColor: "rgba(200, 72, 42, 0.08)",
                border: "1px solid rgba(200, 72, 42, 0.25)",
                borderRadius: 8,
                padding: "0.75rem 1rem",
                fontSize: "0.84rem",
              }}
            >
              {formError}
            </div>
          )}

          <SoftCard className="mb-4">
            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
              <div className="d-flex align-items-start gap-2">
                <div
                  className="d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 8,
                    backgroundColor: "var(--airmail-pale)",
                    color: "var(--airmail-ink)",
                  }}
                >
                  <MapPin size={18} />
                </div>

                <div>
                  <div className="tracking-code mb-1">LOKASI ASAL</div>
                  <h2
                    className="header-font fw-bold mb-1"
                    style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}
                  >
                    {originLocationName}
                  </h2>
                  <p
                    className="body-font mb-0"
                    style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.8rem" }}
                  >
                    {overrideOrigin
                      ? "Lokasi asal diganti manual"
                      : "Default dari akun yang sedang login"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOriginEditable((current) => !current)}
                className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                style={{
                  border: "1px solid var(--airmail-pale)",
                  color: "var(--airmail-ink)",
                  borderRadius: 6,
                  minHeight: 42,
                  fontSize: "0.82rem",
                }}
              >
                <Edit3 size={15} />
                {isOriginEditable ? "Batal Ganti" : "Ganti Asal"}
              </button>
            </div>

            {isOriginEditable && (
              <div className="mt-3">
                <SearchSelect
                  label="Pilih Lokasi Asal Baru"
                  placeholder="Cari lokasi asal..."
                  useSearchQuery={useLocationSearchQuery}
                  selectedOption={overrideOrigin}
                  getSubtitle={(item) => item.address || "Tidak ada detail"}
                  onChange={(item) => {
                    setOverrideOrigin(item);
                    setIsOriginEditable(false);
                  }}
                />
              </div>
            )}
          </SoftCard>

          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <div className="d-flex flex-column gap-3">
                <SoftCard>
                  <SectionTitle
                    icon={MapPin}
                    title="Lokasi Akhir"
                    description="Tentukan tujuan akhir pengiriman terlebih dahulu."
                  />

                  <SearchSelect
                    label="Lokasi Tujuan"
                    placeholder="Cari lokasi tujuan..."
                    useSearchQuery={useLocationSearchQuery}
                    selectedOption={destination}
                    getSubtitle={(item) => item.address || "Tidak ada detail"}
                    onChange={setDestination}
                  />

                  <button
                    type="button"
                    onClick={() => setIsRoundTrip((current) => !current)}
                    className="w-100 d-flex align-items-center justify-content-between text-start mt-3"
                    style={{
                      backgroundColor: isRoundTrip ? "var(--airmail-pale)" : "#fff",
                      border: "1px solid var(--airmail-pale)",
                      borderRadius: 6,
                      padding: "0.8rem 0.9rem",
                      color: "var(--airmail-ink)",
                    }}
                  >
                    <span className="d-flex align-items-center gap-2">
                      <ArrowLeftRight size={17} />
                      <span className="body-font fw-semibold" style={{ fontSize: "0.86rem" }}>
                        Pengiriman pulang-pergi
                      </span>
                    </span>

                    <span
                      className="body-font fw-bold"
                      style={{
                        color: isRoundTrip ? "var(--airmail-mid)" : "var(--airmail-ink)",
                        opacity: isRoundTrip ? 1 : 0.45,
                        fontSize: "0.78rem",
                      }}
                    >
                      {isRoundTrip ? "AKTIF" : "NONAKTIF"}
                    </span>
                  </button>
                </SoftCard>

                <SoftCard>
                  <SectionTitle
                    icon={UserRound}
                    title="Penerima"
                    description="Pilih penerima yang akan menerima barang atau dokumen."
                  />

                  <div className="row g-3">
                    <div className="col-12">
                      <SearchSelect
                        label="Nama Penerima"
                        placeholder="Cari penerima..."
                        useSearchQuery={useRecipientSearchQuery}
                        selectedOption={recipient}
                        getSubtitle={(item) =>
                          item.defaultLocation?.name || item.location || "Tidak ada lokasi"
                        }
                        onChange={setRecipient}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <FieldLabel>Pengirim</FieldLabel>
                      <TextInput value={currentUser?.name || "-"} disabled />
                    </div>

                    <div className="col-12 col-md-6">
                      <FieldLabel>No. HP Pengirim</FieldLabel>
                      <TextInput value={currentUser?.phone || "-"} disabled />
                    </div>
                  </div>
                </SoftCard>

                <SoftCard>
                  <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
                    <SectionTitle
                      icon={PackagePlus}
                      title="Daftar Barang"
                      description="Barang ditampilkan ringkas. Detail input ada di modal."
                    />

                    <button
                      type="button"
                      onClick={openAddItemModal}
                      className="btn d-flex align-items-center gap-2 fw-semibold"
                      style={{
                        backgroundColor: "var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                        border: "none",
                        borderRadius: 6,
                        padding: "0.55rem 0.85rem",
                        fontSize: "0.8rem",
                      }}
                    >
                      <Plus size={15} />
                      Tambah
                    </button>
                  </div>

                  <div className="d-flex flex-column gap-2">
                    {items.length === 0 && (
                      <p
                        className="body-font mb-0 text-center py-3"
                        style={{ color: "var(--airmail-ink)", opacity: 0.55, fontSize: "0.84rem" }}
                      >
                        Belum ada barang ditambahkan.
                      </p>
                    )}

                    {items.map((item, index) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openEditItemModal(item)}
                        className="tracking-row d-flex align-items-center justify-content-between gap-3 border-0 text-start bg-transparent"
                      >
                        <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
                          {item.imagePreviewUrl && (
                            <img
                              src={item.imagePreviewUrl}
                              alt={item.item_name}
                              style={{
                                width: 40,
                                height: 40,
                                borderRadius: 6,
                                objectFit: "cover",
                                flexShrink: 0,
                              }}
                            />
                          )}

                          <div style={{ minWidth: 0 }}>
                            <div className="tracking-code mb-1">
                              ITEM {String(index + 1).padStart(2, "0")}
                            </div>
                            <div
                              className="body-font fw-semibold text-truncate"
                              style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
                            >
                              {item.item_name}
                            </div>
                            <div
                              className="body-font"
                              style={{
                                color: "var(--airmail-ink)",
                                opacity: 0.58,
                                fontSize: "0.76rem",
                              }}
                            >
                              Qty {item.quantity}
                              {item.description ? ` · ${item.description}` : ""}
                            </div>
                          </div>
                        </div>

                        <span
                          role="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            removeItem(item.id);
                          }}
                          className="btn d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 6,
                            border: "1px solid var(--airmail-pale)",
                            color: "var(--airmail-ink)",
                          }}
                        >
                          <Trash2 size={15} />
                        </span>
                      </button>
                    ))}
                  </div>
                </SoftCard>

                <SoftCard>
                  <SectionTitle
                    icon={FileImage}
                    title="Catatan Pengiriman"
                    description="Instruksi khusus untuk PIC atau driver."
                  />

                  <TextArea
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Catatan..."
                  />
                </SoftCard>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="btn d-md-none d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                  style={{
                    backgroundColor: "var(--airmail-mid)",
                    color: "var(--airmail-white)",
                    borderRadius: 6,
                    border: "none",
                    minHeight: 48,
                    fontSize: "0.9rem",
                    opacity: isSubmitting ? 0.7 : 1,
                  }}
                >
                  {isSubmitting ? <Loader2 size={17} className="spin" /> : <Send size={17} />}
                  {isSubmitting ? "Mengirim..." : "Kirim Request"}
                </button>
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="position-sticky" style={{ top: 24 }}>
                <SoftCard>
                  <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

                  <h2
                    className="header-font fw-bold mb-2"
                    style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
                  >
                    Ringkasan Request
                  </h2>

                  <div className="d-flex flex-column gap-2">
                    <div className="tracking-row">
                      <div className="tracking-code">ASAL</div>
                      <div
                        className="body-font"
                        style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                      >
                        {originLocationName}
                      </div>
                    </div>

                    <div className="tracking-row">
                      <div className="tracking-code">TUJUAN</div>
                      <div
                        className="body-font"
                        style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                      >
                        {destination?.name || "Belum dipilih"}
                      </div>
                    </div>

                    <div className="tracking-row">
                      <div className="tracking-code">PENERIMA</div>
                      <div
                        className="body-font"
                        style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                      >
                        {recipient?.name || "Belum dipilih"}
                      </div>
                    </div>

                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">TOTAL ITEM</div>
                        <div
                          className="body-font"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                        >
                          {items.length} barang
                        </div>
                      </div>
                      <span className="status-stamp status-stamp--pending">Draft</span>
                    </div>

                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">ROUND TRIP</div>
                        <div
                          className="body-font"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                        >
                          {isRoundTrip ? "Ya, perlu kembali" : "Tidak"}
                        </div>
                      </div>

                      {isRoundTrip && <CheckCircle2 size={18} color="var(--airmail-mid)" />}
                    </div>
                  </div>
                </SoftCard>
              </div>
            </div>
          </div>
        </div>

        {editingItem && (
          <ItemModal
            initialItem={editingItem}
            onSave={handleSaveItem}
            onClose={() => setEditingItem(null)}
          />
        )}
      </div>
    </MainLayout>
  );
}
