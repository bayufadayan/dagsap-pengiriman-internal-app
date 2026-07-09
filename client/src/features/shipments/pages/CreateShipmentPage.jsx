// REACT ECOSYSTEM
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

// THIRD-PARTY LIBRARIES
import imageCompression from "browser-image-compression";
import {
  ArrowLeftRight,
  CheckCircle2,
  Edit3,
  FileImage,
  FileText,
  MapPin,
  Package,
  PackagePlus,
  Plus,
  Send,
  Trash2,
  UserRound,
} from "lucide-react";

// LIB, STATE, & HOOKS
import axiosInstance from "@/lib/api/axiosInstance";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import useAuthStore from "@/stores/authStore";
import createEmptyItem from "../utils/itemGenerator";
import { getApiErrorMessage } from "@/utils/apiErrorMessage";
import {
  getLocationId,
  getLocationName,
  getLocationSubtitle,
  getUserSubtitle,
} from "@/features/shipments/utils/shipmentFormatters";
import { searchLocations } from "@/features/shipments/api/locationApi";
import { searchUsers } from "../api/userApi";

// LAYOUT & UI COMPONENTS
import MainLayout from "@/layouts/MainLayout";
import SoftContainer from "@/components/ui/SoftContainer";
import FieldLabel from "@/components/ui/FieldLabel";
import TextField from "@/components/ui/TextField";
import TextAreaField from "@/components/ui/TextAreaField";
import MyButton from "@/components/ui/MyButton";

// SHARED AND LOCAL COMPONENTS
import SectionTitle from "@/components/shared/SectionTitle";
import Greeting from "@/features/dashboard/components/Greeting";
import DisabledNotice from "../components/DisabledNotice";
import ItemModal from "../components/ItemModal";
import SearchSelect from "../components/SearchSelect";
import SuccessModal from "../components/SuccessModal";
import ToastNotice from "../components/ToastNotice";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import CategoryOption from "../components/CategoryOption";

export default function CreateShipmentPage() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((state) => state.user);

  const [isRoundTrip, setIsRoundTrip] = useState(false);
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
  const canManageRecipient = Boolean(destination?.id);
  const canManageItems = Boolean(destination?.id && recipient?.id);

  const searchUsersByDestination = useMemo(() => {
    const locationId = destination?.id;
    console.log("Creating searchUsersByDestination with locationId:", locationId);

    return async (keyword) => {
      return searchUsers(keyword, locationId);
    };
  }, [destination?.id]);

  useEffect(() => {
    console.log("Destination changed:", destination);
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

    // const oversizedFile = items.find((item) => item.imageFile && item.imageFile.size > 5 * 1024 * 1024);
    // if (oversizedFile) return `Foto ${oversizedFile.item_name} lebih dari 5MB.`;

    return "";
  }

  async function uploadItemImages() {
    if (itemsWithPhoto.length === 0) return {};

    const formData = new FormData();
    const options = {
      maxSizeMB: 1, // Target ukuran maksimal
      maxWidthOrHeight: 1920, // Resolusi maksimal
      useWebWorker: true,
    };

    await Promise.all(
      itemsWithPhoto.map(async (item) => {
        try {
          const compressedFile = await imageCompression(item.imageFile, options);
          formData.append(item.fieldName, compressedFile);
        } catch (error) {
          console.error(`Gagal kompres foto ${item.item_name}:`, error);
          formData.append(item.fieldName, item.imageFile);
        }
      }),
    );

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
      console.log("TESTI", uploadedUrls);

      const payload = {
        shipment_category: shipmentCategory,
        sender_id: currentUser.id,
        sender_name: currentUser.name,
        sender_phone: currentUser.phone || null,
        recipient_id: recipient.id,
        recipient_name: recipientPrefix ? `${recipientPrefix} ${recipient.name}` : recipient.name,
        recipient_alias: recipientPrefix ? `${recipientPrefix} ${recipientAlias}` : recipientAlias || null,
        recipient_phone: recipient.phone || null,
        origin_location_id: originLocationId,
        destination_location_id: destination.id,
        is_round_trip: isRoundTrip,
        notes: notes.trim() || null,
        items: items.map((item) => {
          console.log("ini 1", uploadedUrls[item.fieldName.trim()]);
          console.log("ini 2", uploadedUrls[item.fieldName]);
          return {
            item_name: item.item_name.trim(),
            quantity: Number(item.quantity) || 1,
            description: item.description?.trim() || null,
            img_item_url: uploadedUrls[item.fieldName.trim()] || null,
          };
        }),
      };

      const response = await axiosInstance.post("/shipments", payload);
      const shipment = response.data?.data || response.data;

      setCreatedShipment(shipment);
    } catch (error) {
      showError(getApiErrorMessage(error, "Gagal membuat pengiriman. Silakan coba lagi."));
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

            <MyButton
              type="button"
              maxWidth="medium"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="font-normal d-none"
              style={{
                opacity: isSubmitting ? 0.7 : 1,
              }}
            >
              {isSubmitting ? <LoadingSpinner color="#FFFFFF" height={16} width={16} /> : <Send size={16} />}
              {isSubmitting ? "Mengirim..." : "Buat Pengiriman"}
            </MyButton>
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

          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <SoftContainer className="mb-4">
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
              </SoftContainer>
              <div className="d-flex flex-column gap-3">
                <SoftContainer>
                  <SectionTitle icon={MapPin} title="Lokasi Tujuan" description="Tentukan tujuan akhir pengiriman." />

                  <SearchSelect
                    label="Lokasi Tujuan"
                    placeholder="Cari lokasi tujuan..."
                    searchFn={searchLocations}
                    selectedOption={destination}
                    getSubtitle={getLocationSubtitle}
                    disabledOptionId={originLocationId}
                    disabledLabel="Lokasi Anda"
                    onChange={(item) => {
                      setDestination(item);
                      setRecipient(null);
                      setItems([]);
                      setEditingItem(null);
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => setIsRoundTrip((current) => !current)}
                    className="w-100 d-none align-items-center justify-content-between text-start mt-3"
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
                </SoftContainer>

                <SoftContainer>
                  <SectionTitle icon={Package} title="Kategori Pengiriman" description="Pilih jenis kiriman kamu." />

                  <div className="col-12 mt-1">
                    <FieldLabel>Jenis Item</FieldLabel>

                    <div className="d-flex flex-wrap gap-2 mt-1">
                      <CategoryOption
                        icon={FileText}
                        label="Dokumen"
                        description="Surat, berkas, invoice"
                        name="shipmentCategory"
                        value="document"
                        checked={shipmentCategory === "document"}
                        onChange={(e) => setShipmentCategory(e.target.value)}
                      />

                      <CategoryOption
                        icon={Package}
                        label="Barang"
                        description="Paket, produk fisik"
                        name="shipmentCategory"
                        value="goods"
                        checked={shipmentCategory === "goods"}
                        onChange={(e) => setShipmentCategory(e.target.value)}
                      />
                    </div>
                  </div>
                </SoftContainer>

                <SoftContainer>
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
                        <FieldLabel>To:</FieldLabel>

                        <div className="d-flex flex-wrap gap-2 mb-3">
                          {[
                            { value: "Bapak", label: "Bapak" },
                            { value: "Ibu", label: "Ibu" },
                            { value: "", label: "Tidak pakai" },
                          ].map((option) => {
                            const isChecked = recipientPrefix === option.value;

                            return (
                              <label
                                key={option.label}
                                htmlFor={`prefix-${option.label.toLowerCase().replace(/\s+/g, "-")}`}
                                className="body-font fw-semibold"
                                style={{
                                  border: `1px solid ${isChecked ? "var(--airmail-mid)" : "#c3c6d6"}`,
                                  backgroundColor: isChecked ? "var(--airmail-mid)" : "#fff",
                                  color: isChecked ? "var(--airmail-white)" : "var(--airmail-ink)",
                                  borderRadius: 999,
                                  padding: "0.45rem 0.95rem",
                                  fontSize: "0.82rem",
                                  cursor: canManageRecipient ? "pointer" : "not-allowed",
                                  opacity: canManageRecipient ? 1 : 0.5,
                                  transition: "background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease",
                                }}
                              >
                                <input
                                  type="radio"
                                  name="recipientPrefix"
                                  id={`prefix-${option.label.toLowerCase().replace(/\s+/g, "-")}`}
                                  value={option.value}
                                  checked={isChecked}
                                  disabled={!canManageRecipient}
                                  onChange={(e) => setRecipientPrefix(e.target.value)}
                                  className="visually-hidden"
                                />
                                {option.label}
                              </label>
                            );
                          })}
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
                          onChange={(item) => {
                            setRecipient(item);
                            if (!item?.id) {
                              setItems([]);
                              setEditingItem(null);
                            }
                          }}
                          disabled={!canManageRecipient}
                        />

                        <div className="mt-3">
                          <FieldLabel>Nama Panggilan (Opsional)</FieldLabel>
                          <div className="row g-2">
                            <div className="col-4 col-md-3">
                              <TextField
                                value={recipientPrefix || "Tidak pakai"}
                                disabled
                                style={{
                                  backgroundColor: "rgba(234, 241, 251, 0.45)",
                                  textAlign: "center",
                                }}
                              />
                            </div>
                            <div className="col-8 col-md-9">
                              <TextField
                                value={recipientAlias}
                                disabled={!canManageRecipient}
                                onChange={(e) => setRecipientAlias(e.target.value)}
                                placeholder="Contoh: Agus, Sari, Pak Budi Manager"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="col-12 col-md-6">
                        <TextField id="pengirim-nama" label="Pengirim" value={currentUser?.name || "-"} disabled />
                      </div>

                      <div className="col-12 col-md-6">
                        <TextField
                          id="pengirim-hp"
                          label="No. HP Pengirim"
                          value={currentUser?.phone || "-"}
                          disabled
                        />
                      </div>
                    </div>
                  </div>

                  {!canManageRecipient && (
                    <DisabledNotice message="Pilih lokasi tujuan terlebih dahulu untuk mencari penerima." />
                  )}
                </SoftContainer>

                <SoftContainer>
                  <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
                    <SectionTitle
                      icon={PackagePlus}
                      title={`Daftar Barang`}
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

                      {items.map((item) => (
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
                              <div
                                className="body-font fw-semibold text-truncate font-normal"
                                style={{ color: "var(--airmail-ink)" }}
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
                </SoftContainer>

                <SoftContainer>
                  <SectionTitle
                    icon={FileImage}
                    title="Catatan Pengiriman"
                    description="Instruksi tambahan untuk PIC atau driver."
                  />
                  <TextAreaField
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Contoh: Mohon diprioritaskan, dokumen perlu diterima hari ini."
                  />
                </SoftContainer>

                <MyButton
                  type="button"
                  maxWidth="full"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="font-normal"
                  style={{
                    opacity: isSubmitting ? 0.7 : 1,
                  }}
                >
                  {isSubmitting ? <LoadingSpinner color="#FFFFFF" height={16} width={16} /> : <Send size={17} />}
                  {isSubmitting ? "Mengirim..." : "Buat Pengiriman"}
                </MyButton>
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="position-sticky" style={{ top: 24 }}>
                <SoftContainer>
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

                    <div className="tracking-row d-flex align-items-center justify-content-between d-none">
                      <div>
                        <div className="tracking-code">ROUND TRIP</div>
                        <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                          {isRoundTrip ? "Ya, perlu kembali" : "Tidak"}
                        </div>
                      </div>

                      {isRoundTrip && <CheckCircle2 size={18} color="var(--airmail-mid)" />}
                    </div>
                  </div>
                </SoftContainer>

                <SoftContainer className="mt-3" style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}>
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
                </SoftContainer>
              </div>
            </div>
          </div>
        </div>

        {editingItem && (
          <ItemModal initialItem={editingItem} onSave={handleSaveItem} onClose={() => setEditingItem(null)} />
        )}

        <ToastNotice message={toastError} onClose={() => setToastError("")} />

        <SuccessModal
          shipment={createdShipment}
          onDetail={goToCreatedShipmentDetail}
          onDashboard={() => navigate("/user/dashboard")}
        />
      </div>
    </MainLayout>
  );
}
