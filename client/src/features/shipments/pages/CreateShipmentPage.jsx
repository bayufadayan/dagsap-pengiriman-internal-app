import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeftRight,
  CheckCircle2,
  Edit3,
  FileImage,
  Loader2,
  Lock,
  MapPin,
  PackagePlus,
  Plus,
  Search,
  Send,
  Trash2,
  Upload,
  UserRound,
  X,
  XCircle,
  Package,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import axiosInstance from "@/lib/api/axiosInstance";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import useAuthStore from "@/stores/authStore";

function makeId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function generateFieldName() {
  const today = new Date();
  const datePart = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}${String(today.getDate()).padStart(2, "0")}`;
  const randomPart = Math.random().toString(36).slice(2, 8);

  return `item-${datePart}-${randomPart}`;
}

function createEmptyItem() {
  return {
    id: makeId(),
    fieldName: generateFieldName(),
    item_name: "",
    quantity: 1,
    description: "",
    imageFile: null,
    imagePreviewUrl: "",
  };
}

function getApiMessage(error, fallback = "Terjadi kesalahan. Silakan coba lagi.") {
  const responseData = error?.response?.data;

  if (typeof responseData?.message === "string") return responseData.message;
  if (typeof responseData?.error === "string") return responseData.error;

  const firstIssue = responseData?.errors?.[0]?.message || responseData?.issues?.[0]?.message;
  if (firstIssue) return firstIssue;

  return error?.message || fallback;
}

function getUserLocation(user) {
  return user?.location || user?.defaultLocation || user?.default_location || user?.default_location_data || null;
}

function getLocationId(user, overrideOrigin) {
  const location = getUserLocation(user);
  return overrideOrigin?.id || location?.id || user?.default_location_id || user?.location_id || "";
}

function getLocationName(user, overrideOrigin) {
  const location = getUserLocation(user);
  return overrideOrigin?.name || location?.name || user?.location_name || "-";
}

function getLocationSubtitle(item) {
  return [item?.code, item?.address].filter(Boolean).join(" · ") || item?.type || "Tidak ada detail";
}

function getUserSubtitle(item) {
  return item?.defaultLocation?.name || item?.location?.name || item?.location || item?.email || item?.phone || "Tidak ada detail";
}

async function searchLocations(keyword) {
  const response = await axiosInstance.get("/locations/search", {
    params: { q: keyword },
  });

  return response.data?.data || [];
}

// ✅ PERBAIKAN: Tambahkan log dan pastikan location_id dikirim
async function searchUsers(keyword, locationId) {
  // Debug: hapus baris ini setelah konfirmasi berjalan
  console.log("🔍 searchUsers called with:", { keyword, locationId });

  // Build params manual agar tidak di-skip oleh axios
  const params = {
    q: keyword,
    exclude_self: true,
  };

  // Hanya tambahkan location_id jika ada nilainya
  if (locationId) {
    params.location_id = locationId;
  }

  console.log("📡 Final params:", params);

  const response = await axiosInstance.get("/users/search", {
    params,
  });

  return response.data?.data || [];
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
        <h2 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>
          {title}
        </h2>
        {description && (
          <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}>
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

function FieldLabel({ children }) {
  return (
    <label className="body-font fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.78rem" }}>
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

function DisabledNotice({ message }) {
  if (!message) return null;

  return (
    <div
      className="body-font d-flex align-items-center gap-2"
      style={{
        fontSize: "0.78rem",
        color: "#d4840a",
        backgroundColor: "rgba(212, 132, 10, 0.08)",
        border: "1px solid rgba(212, 132, 10, 0.2)",
        borderRadius: 6,
        padding: "0.5rem 0.75rem",
        marginTop: "0.75rem",
      }}
    >
      <Lock size={13} style={{ flexShrink: 0 }} />
      <span>{message}</span>
    </div>
  );
}

function SearchSelect({
  label,
  placeholder,
  selectedOption,
  onChange,
  searchFn,
  getSubtitle = () => "Tidak ada detail",
  disabled = false,
}) {
  const wrapperRef = useRef(null);
  const [keyword, setKeyword] = useState("");
  const [options, setOptions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    function handleClickOutside(event) {
      if (!wrapperRef.current?.contains(event.target)) {
        setIsOpen(false);
        setKeyword("");
        setErrorMessage("");
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    const trimmedKeyword = keyword.trim();
    if (!trimmedKeyword) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOptions([]);
      setIsFetching(false);
      setErrorMessage("");
      return undefined;
    }

    let isCancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        setIsFetching(true);
        setErrorMessage("");
        const result = await searchFn(trimmedKeyword);

        if (!isCancelled) {
          setOptions(Array.isArray(result) ? result : []);
        }
      } catch (error) {
        if (!isCancelled) {
          setOptions([]);
          setErrorMessage(getApiMessage(error, "Gagal mencari data."));
        }
      } finally {
        if (!isCancelled) setIsFetching(false);
      }
    }, 350);

    return () => {
      isCancelled = true;
      window.clearTimeout(timer);
    };
  }, [isOpen, keyword, searchFn]);

  return (
    <div ref={wrapperRef} className="position-relative">
      <FieldLabel>{label}</FieldLabel>

      <div
        className="d-flex align-items-center gap-2"
        style={{
          border: "1px solid var(--airmail-pale)",
          borderRadius: 6,
          minHeight: 44,
          padding: "0 0.75rem",
          backgroundColor: disabled ? "rgba(234, 241, 251, 0.45)" : "#fff",
        }}
      >
        <Search size={16} color="var(--airmail-ink)" style={{ opacity: 0.55 }} />
        <input
          type="text"
          value={isOpen ? keyword : selectedOption?.name || ""}
          disabled={disabled}
          onFocus={() => {
            if (!disabled) setIsOpen(true);
          }}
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
            backgroundColor: "transparent",
          }}
        />
        {isFetching && <Loader2 size={15} className="spin" style={{ opacity: 0.55 }} />}
      </div>

      {isOpen && !disabled && (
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
                setErrorMessage("");
              }}
              className="w-100 border-0 bg-white text-start"
              style={{
                padding: "0.75rem 0.9rem",
                color: "var(--airmail-ink)",
                borderBottom: "1px solid var(--airmail-pale)",
              }}
            >
              <div className="body-font fw-semibold" style={{ fontSize: "0.84rem" }}>
                {item.name || "-"}
              </div>
              <div className="body-font" style={{ fontSize: "0.76rem", opacity: 0.58 }}>
                {getSubtitle(item)}
              </div>
            </button>
          ))}

          {!isFetching && keyword.trim() && options.length === 0 && !errorMessage && (
            <div className="body-font" style={{ padding: "0.8rem 0.9rem", color: "var(--airmail-ink)", opacity: 0.6 }}>
              Data tidak ditemukan.
            </div>
          )}

          {!isFetching && errorMessage && (
            <div className="body-font" style={{ padding: "0.8rem 0.9rem", color: "#c8482a", fontSize: "0.82rem" }}>
              {errorMessage}
            </div>
          )}

          {!keyword.trim() && (
            <div className="body-font" style={{ padding: "0.8rem 0.9rem", color: "var(--airmail-ink)", opacity: 0.5 }}>
              Ketik untuk mencari.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ToastNotice({ message, onClose }) {
  if (!message) return null;

  return (
    <div className="position-fixed end-0 top-0 p-3" style={{ zIndex: 1080, maxWidth: 420, width: "100%" }}>
      <div
        className="bg-white d-flex align-items-start gap-3"
        style={{
          border: "1px solid rgba(200, 72, 42, 0.25)",
          borderLeft: "4px solid #c8482a",
          borderRadius: 8,
          boxShadow: "0 14px 35px rgba(26,43,76,0.12)",
          padding: "0.85rem 0.9rem",
        }}
      >
        <XCircle size={18} color="#c8482a" className="flex-shrink-0 mt-1" />
        <div className="flex-grow-1" style={{ minWidth: 0 }}>
          <div className="body-font fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}>
            Data belum sesuai
          </div>
          <div className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.8rem" }}>
            {message}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="btn p-0 d-flex align-items-center justify-content-center flex-shrink-0"
          style={{ width: 24, height: 24, color: "var(--airmail-ink)", opacity: 0.65 }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

function SuccessModal({ shipment, onDetail, onDashboard }) {
  if (!shipment) return null;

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
          maxWidth: 460,
          borderRadius: 10,
          border: "1px solid var(--airmail-pale)",
          overflow: "hidden",
        }}
      >
        <div className="airmail-stripe" style={{ height: 6 }} />

        <div className="p-3 p-md-4 text-center">
          <div
            className="d-flex align-items-center justify-content-center mx-auto mb-3"
            style={{
              width: 58,
              height: 58,
              borderRadius: 999,
              backgroundColor: "rgba(46, 125, 90, 0.12)",
              color: "#2e7d5a",
              border: "1px solid rgba(46, 125, 90, 0.2)",
            }}
          >
            <CheckCircle2 size={27} />
          </div>

          <h2 className="header-font fw-bold mb-2" style={{ color: "var(--airmail-ink)", fontSize: "1.15rem" }}>
            Pengiriman berhasil dibuat
          </h2>

          <p className="body-font mb-3" style={{ color: "var(--airmail-ink)", opacity: 0.64, fontSize: "0.84rem" }}>
            Shipment sudah masuk ke sistem dan menunggu proses dari PIC.
          </p>

          <div className="tracking-row text-start mb-3" style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}>
            <div className="tracking-code mb-1">KODE SHIPMENT</div>
            <div className="body-font fw-semibold" style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}>
              {shipment.code || "-"}
            </div>
          </div>

          <div className="d-flex flex-column flex-md-row gap-2">
            <button
              type="button"
              onClick={onDashboard}
              className="btn fw-semibold w-100"
              style={{
                border: "1px solid var(--airmail-pale)",
                color: "var(--airmail-ink)",
                borderRadius: 6,
                minHeight: 46,
                fontSize: "0.86rem",
              }}
            >
              Kembali ke Dashboard
            </button>

            <button
              type="button"
              onClick={onDetail}
              className="btn fw-semibold w-100"
              style={{
                backgroundColor: "var(--airmail-mid)",
                color: "var(--airmail-white)",
                borderRadius: 6,
                border: "none",
                minHeight: 46,
                fontSize: "0.86rem",
              }}
            >
              Lihat Detail
            </button>
          </div>
        </div>
      </div>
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

    if (!file.type.startsWith("image/")) return;

    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
  }

  function handleSave() {
    if (!itemName.trim()) return;

    onSave({
      ...initialItem,
      item_name: itemName.trim(),
      quantity: Math.max(Number(quantity) || 1, 1),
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
              title={initialItem.item_name ? "Edit Barang" : "Tambah Barang"}
              description="Isi nama barang, jumlah, keterangan, dan foto jika diperlukan."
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
              <TextInput value={itemName} onChange={(event) => setItemName(event.target.value)} placeholder="Contoh: Dokumen kontrak" />
            </div>

            <div className="col-12 col-md-4">
              <FieldLabel>Jumlah</FieldLabel>
              <TextInput type="number" min="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} />
            </div>

            <div className="col-12">
              <FieldLabel>Keterangan</FieldLabel>
              <TextArea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Contoh: Map coklat, dokumen rahasia, perlu tanda tangan."
              />
            </div>

            <div className="col-12">
              <FieldLabel>Foto Barang</FieldLabel>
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
                <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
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
                      <img src={imagePreviewUrl} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <FileImage size={19} />
                    )}
                  </div>

                  <div style={{ minWidth: 0 }}>
                    <p className="body-font fw-semibold mb-1 text-truncate" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                      {imageFile ? imageFile.name : "Upload foto barang"}
                    </p>
                    <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}>
                      JPG, PNG, WEBP. Maksimal 5MB per file.
                    </p>
                  </div>
                </div>

                <Upload size={18} color="var(--airmail-mid)" />
                <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp" className="d-none" onChange={handleFileChange} />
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
  const [toastError, setToastError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdShipment, setCreatedShipment] = useState(null);
  const [recipientPrefix, setRecipientPrefix] = useState("");
  const [recipientAlias, setRecipientAlias] = useState("");
  const [shipmentCategory, setShipmentCategory] = useState("document");

  const originLocationName = getLocationName(currentUser, overrideOrigin);
  const originLocationId = getLocationId(currentUser, overrideOrigin);

  const itemsWithPhoto = useMemo(() => items.filter((item) => item.imageFile), [items]);
  const totalQuantity = useMemo(() => items.reduce((total, item) => total + (Number(item.quantity) || 0), 0), [items]);

  // Gate: Penerima cuma bisa diisi setelah Lokasi Tujuan dipilih.
  const canManageRecipient = Boolean(destination?.id);
  // Gate: Barang cuma bisa diisi setelah Lokasi Tujuan DAN Penerima dipilih.
  const canManageItems = Boolean(destination?.id && recipient?.id);

  // ✅ PERBAIKAN: Gunakan useCallback agar reference berubah saat destination?.id berubah
  const searchUsersByDestination = useMemo(() => {
    const locationId = destination?.id;
    console.log("🔄 Creating searchUsersByDestination with locationId:", locationId);

    return async (keyword) => {
      return searchUsers(keyword, locationId);
    };
  }, [destination?.id]);

  // ✅ Reset recipient saat destination berubah
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRecipient(null);
  }, [destination?.id]);

  // ✅ Reset barang saat penerima berubah/hilang, supaya urutan pengisian tetap konsisten.
  useEffect(() => {
    if (!recipient?.id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setItems([]);
      setEditingItem(null);
    }
  }, [recipient?.id]);

  // ✅ Debug: log destination changes
  useEffect(() => {
    console.log("📍 Destination changed:", destination);
  }, [destination]);

  function showError(message) {
    setFormError(message);
    setToastError(message);
  }

  function openAddItemModal() {
    if (!canManageItems) return;
    setEditingItem(createEmptyItem());
  }

  function openEditItemModal(item) {
    if (!canManageItems) return;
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
    if (!currentUser?.id) return "Data user login belum tersedia.";
    if (!originLocationId) return "Lokasi asal belum tersedia. Pilih lokasi asal secara manual.";
    if (!destination?.id) return "Pilih lokasi tujuan terlebih dahulu.";
    if (destination.id === originLocationId) return "Lokasi tujuan tidak boleh sama dengan lokasi asal.";
    if (!recipient?.id) return "Pilih penerima terlebih dahulu.";
    if (recipient.id === currentUser.id) return "Penerima tidak boleh sama dengan pengirim.";
    if (items.length === 0) return "Tambahkan minimal satu barang.";

    const emptyItem = items.find((item) => !item.item_name?.trim());
    if (emptyItem) return "Nama barang tidak boleh kosong.";

    const invalidQuantity = items.find((item) => Number(item.quantity) < 1);
    if (invalidQuantity) return "Jumlah barang minimal 1.";

    const oversizedFile = items.find((item) => item.imageFile && item.imageFile.size > 5 * 1024 * 1024);
    if (oversizedFile) return `Foto ${oversizedFile.item_name} lebih dari 5MB.`;

    return "";
  }

  async function uploadItemImages() {
    if (itemsWithPhoto.length === 0) return {};

    const formData = new FormData();
    itemsWithPhoto.forEach((item) => {
      formData.append(item.fieldName, item.imageFile);
    });

    const response = await axiosInstance.post("/uploads/", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data?.data || {};
  }

  async function handleSubmit() {
    if (isSubmitting) return;

    const validationError = validateForm();
    if (validationError) {
      showError(validationError);
      return;
    }

    setFormError("");
    setToastError("");
    setIsSubmitting(true);

    try {
      const uploadedUrls = await uploadItemImages();

      const payload = {
        shipment_category: shipmentCategory,
        sender_id: currentUser.id,
        sender_name: currentUser.name,
        sender_phone: currentUser.phone || null,
        recipient_id: recipient.id,
        recipient_name: recipientPrefix ? `${recipientPrefix} ${recipient.name}` : recipient.name,
        recipient_alias: recipientAlias || null,
        recipient_phone: recipient.phone || null,
        origin_location_id: originLocationId,
        destination_location_id: destination.id,
        is_round_trip: isRoundTrip,
        notes: notes.trim() || null,
        items: items.map((item) => ({
          item_name: item.item_name.trim(),
          quantity: Number(item.quantity) || 1,
          description: item.description?.trim() || null,
          img_item_url: uploadedUrls[item.fieldName] || null,
        })),
      };

      const response = await axiosInstance.post("/shipments", payload);
      const shipment = response.data?.data || response.data;

      setCreatedShipment(shipment);
    } catch (error) {
      showError(getApiMessage(error, "Gagal membuat pengiriman. Silakan coba lagi."));
    } finally {
      setIsSubmitting(false);
    }
  }

  function goToCreatedShipmentDetail() {
    const shipmentId = createdShipment?.id || createdShipment?.data?.id;
    if (shipmentId) {
      navigate(`/user/shipments/${shipmentId}`);
      return;
    }

    navigate("/user/shipments");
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
              <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>
                Buat permintaan baru
              </p>
              <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>
                Buat Pengiriman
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
                  <h2 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>
                    {originLocationName}
                  </h2>
                  <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.8rem" }}>
                    {overrideOrigin ? "Lokasi asal diganti manual." : "Default dari akun yang sedang login."}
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
                  searchFn={searchLocations}
                  selectedOption={overrideOrigin}
                  getSubtitle={getLocationSubtitle}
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
                  <SectionTitle icon={MapPin} title="Lokasi Tujuan" description="Tentukan tujuan akhir pengiriman." />

                  <SearchSelect
                    label="Lokasi Tujuan"
                    placeholder="Cari lokasi tujuan..."
                    searchFn={searchLocations}
                    selectedOption={destination}
                    getSubtitle={getLocationSubtitle}
                    onChange={(item) => {
                      console.log("🎯 Destination selected:", item);
                      setDestination(item);
                    }}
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
                    icon={Package}
                    title="Kategori Pengiriman"
                    description="Pilih jenis kiriman kamu."
                  />

                  <div className="col-12 mt-1">
                    <FieldLabel>Jenis Item</FieldLabel>

                    <div className="d-flex flex-wrap gap-2 mt-1">
                      <input
                        type="radio"
                        className="btn-check"
                        name="shipmentCategory"
                        id="category-document"
                        value="document"
                        checked={shipmentCategory === "document"}
                        onChange={(e) => setShipmentCategory(e.target.value)}
                      />
                      <label className="btn btn-outline-primary btn-sm" htmlFor="category-document">
                        Dokumen
                      </label>

                      <input
                        type="radio"
                        className="btn-check"
                        name="shipmentCategory"
                        id="category-goods"
                        value="goods"
                        checked={shipmentCategory === "goods"}
                        onChange={(e) => setShipmentCategory(e.target.value)}
                      />
                      <label className="btn btn-outline-primary btn-sm" htmlFor="category-goods">
                        Barang
                      </label>
                    </div>
                  </div>
                </SoftCard>

                <SoftCard>
                  <SectionTitle
                    icon={UserRound}
                    title="Penerima"
                    description={
                      canManageRecipient
                        ? "Pilih user penerima yang akan menerima barang atau dokumen."
                        : "Kunci sampai lokasi tujuan dipilih."
                    }
                  />

                  <div
                    style={{
                      opacity: canManageRecipient ? 1 : 0.5,
                      pointerEvents: canManageRecipient ? "auto" : "none",
                      transition: "opacity 0.15s ease",
                    }}
                  >
                    <div className="row g-3">
                      <div className="col-12">
                        <FieldLabel>Prefix Penerima</FieldLabel>

                        <div className="d-flex flex-wrap gap-2 mb-3">
                          <input
                            type="radio"
                            className="btn-check"
                            name="recipientPrefix"
                            id="prefix-bapak"
                            value="Bapak"
                            checked={recipientPrefix === "Bapak"}
                            disabled={!canManageRecipient}
                            onChange={(e) => setRecipientPrefix(e.target.value)}
                          />
                          <label className="btn btn-outline-primary btn-sm" htmlFor="prefix-bapak">
                            Bapak
                          </label>

                          <input
                            type="radio"
                            className="btn-check"
                            name="recipientPrefix"
                            id="prefix-ibu"
                            value="Ibu"
                            checked={recipientPrefix === "Ibu"}
                            disabled={!canManageRecipient}
                            onChange={(e) => setRecipientPrefix(e.target.value)}
                          />
                          <label className="btn btn-outline-primary btn-sm" htmlFor="prefix-ibu">
                            Ibu
                          </label>

                          <input
                            type="radio"
                            className="btn-check"
                            name="recipientPrefix"
                            id="prefix-none"
                            value=""
                            checked={recipientPrefix === ""}
                            disabled={!canManageRecipient}
                            onChange={(e) => setRecipientPrefix(e.target.value)}
                          />
                          <label className="btn btn-outline-secondary btn-sm" htmlFor="prefix-none">
                            Tidak pakai
                          </label>
                        </div>

                        <SearchSelect
                          label="Nama Penerima"
                          placeholder={
                            canManageRecipient
                              ? "Cari penerima di lokasi tujuan..."
                              : "Pilih lokasi tujuan terlebih dahulu"
                          }
                          searchFn={searchUsersByDestination}
                          selectedOption={recipient}
                          getSubtitle={getUserSubtitle}
                          onChange={setRecipient}
                          disabled={!canManageRecipient}
                        />

                        <div className="mt-3">
                          <FieldLabel>Alias Penerima (Opsional)</FieldLabel>
                          <div className="row g-2">
                            <div className="col-4 col-md-3">
                              <TextInput
                                value={recipientPrefix || "Tidak pakai"}
                                disabled
                                style={{
                                  backgroundColor: "rgba(234, 241, 251, 0.45)",
                                  textAlign: "center",
                                }}
                              />
                            </div>
                            <div className="col-8 col-md-9">
                              <TextInput
                                value={recipientAlias}
                                disabled={!canManageRecipient}
                                onChange={(e) => setRecipientAlias(e.target.value)}
                                placeholder="Contoh: Agus, Sari, Pak RT"
                              />
                            </div>
                          </div>
                        </div>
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
                  </div>

                  {!canManageRecipient && (
                    <DisabledNotice message="Pilih lokasi tujuan terlebih dahulu untuk mencari penerima." />
                  )}
                </SoftCard>

                <SoftCard>
                  <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
                    <SectionTitle
                      icon={PackagePlus}
                      title="Daftar Barang"
                      description={
                        canManageItems
                          ? "Tambah barang satu per satu, termasuk foto bila diperlukan."
                          : "Kunci sampai tujuan dan penerima dipilih."
                      }
                    />

                    <button
                      type="button"
                      onClick={openAddItemModal}
                      disabled={!canManageItems}
                      className="btn d-flex align-items-center gap-2 fw-semibold"
                      style={{
                        backgroundColor: "var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                        border: "none",
                        borderRadius: 6,
                        padding: "0.55rem 0.85rem",
                        fontSize: "0.8rem",
                        opacity: canManageItems ? 1 : 0.5,
                        cursor: canManageItems ? "pointer" : "not-allowed",
                      }}
                    >
                      <Plus size={15} />
                      Tambah
                    </button>
                  </div>

                  <div
                    style={{
                      opacity: canManageItems ? 1 : 0.5,
                      pointerEvents: canManageItems ? "auto" : "none",
                      transition: "opacity 0.15s ease",
                    }}
                  >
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
                              {item.imagePreviewUrl ? (
                                <img
                                  src={item.imagePreviewUrl}
                                  alt={item.item_name}
                                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                />
                              ) : (
                                <FileImage size={18} />
                              )}
                            </div>

                            <div style={{ minWidth: 0 }}>
                              <div className="tracking-code mb-1">ITEM {String(index + 1).padStart(2, "0")}</div>
                              <div
                                className="body-font fw-semibold text-truncate"
                                style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
                              >
                                {item.item_name}
                              </div>
                              <div
                                className="body-font text-truncate"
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
                  </div>

                  {!canManageItems && (
                    <DisabledNotice
                      message={
                        !destination?.id
                          ? "Pilih lokasi tujuan terlebih dahulu sebelum menambah barang."
                          : "Pilih penerima terlebih dahulu sebelum menambah barang."
                      }
                    />
                  )}
                </SoftCard>

                <SoftCard>
                  <SectionTitle icon={FileImage} title="Catatan Pengiriman" description="Instruksi tambahan untuk PIC atau driver." />

                  <TextArea
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Contoh: Mohon diprioritaskan, dokumen perlu diterima hari ini."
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

                  <h2 className="header-font fw-bold mb-2" style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}>
                    Ringkasan Request
                  </h2>

                  <div className="d-flex flex-column gap-2">
                    <div className="tracking-row">
                      <div className="tracking-code">ASAL</div>
                      <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                        {originLocationName}
                      </div>
                    </div>

                    <div className="tracking-row">
                      <div className="tracking-code">TUJUAN</div>
                      <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                        {destination?.name || "Belum dipilih"}
                      </div>
                    </div>

                    <div className="tracking-row">
                      <div className="tracking-code">PENERIMA</div>
                      <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                        {recipient?.name || "Belum dipilih"}
                      </div>
                    </div>

                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">TOTAL ITEM</div>
                        <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                          {items.length} barang · {totalQuantity} qty
                        </div>
                      </div>
                      <span className="status-stamp status-stamp--pending">Draft</span>
                    </div>

                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">FOTO</div>
                        <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                          {itemsWithPhoto.length} file siap upload
                        </div>
                      </div>
                      <FileImage size={18} color="var(--airmail-ink)" style={{ opacity: 0.65 }} />
                    </div>

                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">ROUND TRIP</div>
                        <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                          {isRoundTrip ? "Ya, perlu kembali" : "Tidak"}
                        </div>
                      </div>

                      {isRoundTrip && <CheckCircle2 size={18} color="var(--airmail-mid)" />}
                    </div>
                  </div>
                </SoftCard>

                <SoftCard className="mt-3" style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}>
                  <div className="tracking-code mb-2">CATATAN</div>
                  <p
                    className="body-font mb-0"
                    style={{
                      color: "var(--airmail-ink)",
                      opacity: 0.68,
                      fontSize: "0.8rem",
                      lineHeight: 1.55,
                    }}
                  >
                    Setelah request dikirim, sistem akan membuat kode shipment dan QR secara otomatis.
                  </p>
                </SoftCard>
              </div>
            </div>
          </div>
        </div>

        {editingItem && <ItemModal initialItem={editingItem} onSave={handleSaveItem} onClose={() => setEditingItem(null)} />}

        <ToastNotice message={toastError} onClose={() => setToastError("")} />

        <SuccessModal shipment={createdShipment} onDetail={goToCreatedShipmentDetail} onDashboard={() => navigate("/user/dashboard")} />
      </div>
    </MainLayout>
  );
}