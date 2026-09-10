import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Edit3,
  FileImage,
  FileText,
  Loader2,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  UserRound,
  X,
} from "lucide-react";

import useDebounce from "@/hooks/useDebounce";
import useCreateShipmentForm from "@/features/shipments/hooks/useCreateShipmentForm";
import { searchShipmentLocations } from "@/features/shipments/api/shipmentLookupApi";
import {
  getLocationSubtitle,
  getUserSubtitle,
} from "@/features/shipments/utils/shipmentFormatters";
import styles from "./DashboardCreateShipmentModal.module.css";

const RECENT_RECIPIENTS_KEY = "spid_recent_shipment_recipients_v1";
const MAX_RECENT_RECIPIENTS = 8;

function readRecentRecipients() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(RECENT_RECIPIENTS_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function createRecipientHistoryEntry(recipient, destination) {
  return {
    id: recipient?.id,
    name: recipient?.name || "-",
    phone: recipient?.phone || null,
    position: recipient?.position || null,
    defaultLocation: recipient?.defaultLocation || recipient?.default_location || null,
    destinationId: destination?.id == null ? "" : String(destination.id),
    destinationName: destination?.name || "",
    selectedAt: new Date().toISOString(),
  };
}

function getShortRecipientName(name) {
  return String(name || "-")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .join(" ");
}

function SearchPicker({
  value,
  onChange,
  searchFn,
  placeholder,
  getSubtitle,
  disabledOptionId,
  prefix,
}) {
  const wrapperRef = useRef(null);
  const [keyword, setKeyword] = useState("");
  const [options, setOptions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const debouncedKeyword = useDebounce(keyword, 300);

  useEffect(() => {
    function handleOutside(event) {
      if (!wrapperRef.current?.contains(event.target)) setIsOpen(false);
    }

    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    if (!isOpen || !debouncedKeyword.trim()) return undefined;

    let cancelled = false;

    (async () => {
      setIsLoading(true);
      try {
        const result = await searchFn(debouncedKeyword.trim());
        if (!cancelled) setOptions(Array.isArray(result) ? result : []);
      } catch {
        if (!cancelled) setOptions([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [debouncedKeyword, isOpen, searchFn]);

  return (
    <div className={styles.searchPicker} ref={wrapperRef}>
      {prefix && <span className={styles.searchPrefix}>{prefix}</span>}
      <Search size={16} />
      <input
        type="text"
        value={isOpen ? keyword : value?.name || ""}
        placeholder={placeholder}
        onFocus={() => {
          setKeyword("");
          setOptions([]);
          setIsOpen(true);
        }}
        onChange={(event) => {
          setKeyword(event.target.value);
          setIsOpen(true);
        }}
      />
      {isLoading && <Loader2 size={15} className="spin" />}

      {isOpen && (
        <div className={styles.searchResults}>
          {!keyword.trim() && <p>Ketik nama atau kode untuk mencari.</p>}
          {keyword.trim() && !isLoading && options.length === 0 && <p>Data tidak ditemukan.</p>}
          {options.map((option) => {
            const disabled = disabledOptionId != null && option.id === disabledOptionId;

            return (
              <button
                key={option.id}
                type="button"
                disabled={disabled}
                onClick={() => {
                  if (disabled) return;
                  onChange(option);
                  setKeyword("");
                  setIsOpen(false);
                }}
              >
                <span>
                  <strong>{option.name || "-"}</strong>
                  <small>{getSubtitle(option)}</small>
                </span>
                {disabled && <em>Lokasi Anda</em>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function RoutePicker({
  originName,
  originLocationId,
  isOriginEditable,
  onOriginEdit,
  overrideOrigin,
  onOriginChange,
  destination,
  onDestinationChange,
}) {
  return (
    <div className={styles.routePicker}>
      <div className={styles.routeRail} aria-hidden="true">
        <span className={styles.originDot}><ArrowRight size={14} /></span>
        <i />
        <span className={styles.destinationDot} />
      </div>

      <div className={styles.routeFields}>
        <div className={styles.routeFieldRow}>
          <div>
            <span>Dikirim dari</span>
            {isOriginEditable ? (
              <SearchPicker
                value={overrideOrigin}
                onChange={onOriginChange}
                searchFn={searchShipmentLocations}
                placeholder="Cari lokasi asal..."
                getSubtitle={getLocationSubtitle}
              />
            ) : (
              <strong>{originName}</strong>
            )}
          </div>
          <button type="button" onClick={onOriginEdit} aria-label="Ubah lokasi asal">
            {isOriginEditable ? <X size={16} /> : <Pencil size={15} />}
          </button>
        </div>

        <div className={styles.routeDivider} />

        <div className={styles.routeFieldRow}>
          <div>
            <span>Lokasi tujuan</span>
            <SearchPicker
              value={destination}
              onChange={onDestinationChange}
              searchFn={searchShipmentLocations}
              placeholder="Mau kirim ke mana?"
              getSubtitle={getLocationSubtitle}
              disabledOptionId={originLocationId}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function CategoryCard({ icon: Icon, label, description, value, selected, onChange }) {
  return (
    <label className={`${styles.categoryCard} ${selected ? styles.categoryCardSelected : ""}`}>
      <input type="radio" name="modal-shipment-category" value={value} checked={selected} onChange={onChange} />
      <span><Icon size={20} /></span>
      <div>
        <strong>{label}</strong>
        <small>{description}</small>
      </div>
      <i>{selected && <Check size={13} />}</i>
    </label>
  );
}

function SummaryLines({ originName, destination, shipmentCategory, recipient }) {
  return (
    <div className={styles.summaryLines}>
      <div><span>Dikirim dari</span><strong>{originName}</strong></div>
      <div><span>Menuju</span><strong>{destination?.name || "-"}</strong></div>
      <div>
        <span>{shipmentCategory === "document" ? <FileText size={14} /> : <Package size={14} />}</span>
        <strong>{shipmentCategory === "document" ? "Dokumen" : "Barang"}</strong>
      </div>
      {recipient && <div><span><UserRound size={14} /></span><strong>{recipient.name || "-"}</strong></div>}
    </div>
  );
}

function ItemEditor({ item, shipmentCategory, onSave, onCancel }) {
  const isDocument = shipmentCategory === "document";
  const [name, setName] = useState(item.item_name || "");
  const [quantity, setQuantity] = useState(item.quantity || 1);
  const [description, setDescription] = useState(item.description || "");
  const [imageFile, setImageFile] = useState(item.imageFile || null);
  const [preview, setPreview] = useState(item.imagePreviewUrl || "");

  function handleImage(event) {
    const file = event.target.files?.[0];
    if (!file?.type?.startsWith("image/")) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  }

  return (
    <div className={styles.itemEditor}>
      <div className={styles.itemEditorHeading}>
        <strong>{item.item_name ? "Edit" : "Tambah"} {isDocument ? "Dokumen" : "Barang"}</strong>
        <button type="button" onClick={onCancel}><X size={15} /></button>
      </div>

      <div className={`${styles.itemEditorGrid} ${!preview ? styles.itemEditorGridCompact : ""}`}>
        <label className={preview ? styles.itemPhoto : styles.itemPhotoButton}>
          {preview ? <img src={preview} alt="Preview item" /> : <FileImage size={17} />}
          <input type="file" accept="image/*" onChange={handleImage} />
          <span>
            <Upload size={13} />
            {preview ? "Ubah Foto" : "Tambah Foto"}
            {!preview && <small>Opsional</small>}
          </span>
        </label>

        <div className={styles.itemFields}>
          <label>
            <span>Nama {isDocument ? "Dokumen" : "Barang"}</span>
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Masukkan nama item" />
          </label>
          {!isDocument && (
            <label>
              <span>Jumlah</span>
              <input type="number" min="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} />
            </label>
          )}
          <label>
            <span>Keterangan (Opsional)</span>
            <textarea
              rows="3"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Tambahkan keterangan item"
            />
          </label>
        </div>
      </div>

      <div className={styles.itemEditorActions}>
        <button type="button" onClick={onCancel}>Batal</button>
        <button
          type="button"
          disabled={!name.trim()}
          onClick={() => onSave({
            ...item,
            item_name: name.trim(),
            quantity: isDocument ? 1 : Math.max(Number(quantity) || 1, 1),
            description: description.trim(),
            imageFile,
            imagePreviewUrl: preview,
          })}
        >
          Simpan
        </button>
      </div>
    </div>
  );
}

function StepOne({ form, onNext, onClose }) {
  return (
    <>
      <div className={styles.stepIntro}>
        <h2>Pilih lokasi pengiriman</h2>
        <p>Tentukan lokasi asal dan tujuan pengiriman.</p>
      </div>

      <RoutePicker
        originName={form.originLocationName}
        originLocationId={form.originLocationId}
        isOriginEditable={form.isOriginEditable}
        onOriginEdit={() => form.setIsOriginEditable((current) => !current)}
        overrideOrigin={form.overrideOrigin}
        onOriginChange={(location) => {
          form.setOverrideOrigin(location);
          form.setIsOriginEditable(false);
        }}
        destination={form.destination}
        onDestinationChange={(location) => {
          form.setDestination(location);
          form.setRecipient(null);
          form.clearItems();
        }}
      />

      <div className={`${styles.formSection} ${styles.recipientSection}`}>
        <h2>Kategori Pengiriman</h2>
        <div className={styles.categoryGrid}>
          <CategoryCard
            icon={FileText}
            label="Dokumen"
            description="Surat, berkas, invoice"
            value="document"
            selected={form.shipmentCategory === "document"}
            onChange={(event) => form.setShipmentCategory(event.target.value)}
          />
          <CategoryCard
            icon={Package}
            label="Barang"
            description="Paket atau produk fisik"
            value="goods"
            selected={form.shipmentCategory === "goods"}
            onChange={(event) => form.setShipmentCategory(event.target.value)}
          />
        </div>
      </div>

      <div className={styles.modalActions}>
        <button type="button" onClick={onClose}>Batal</button>
        <button type="button" disabled={!form.destination?.id} onClick={onNext}>
          Lanjut, Pilih Penerima <ArrowRight size={16} />
        </button>
      </div>
    </>
  );
}

function StepTwo({ form, onBack, onNext }) {
  const [recipientHistory, setRecipientHistory] = useState(readRecentRecipients);
  const prefixOptions = [
    { value: "Bapak", label: "Bapak" },
    { value: "Ibu", label: "Ibu" },
    { value: "", label: "Tanpa Sapaan" },
  ];
  const recentRecipients = recipientHistory.filter(
    (item) => item.destinationId === String(form.destination?.id ?? ""),
  );

  function selectRecipient(recipient, remember = true) {
    form.setRecipient(recipient);
    form.clearItems();

    if (!remember || !recipient?.id || !form.destination?.id) return;

    const nextEntry = createRecipientHistoryEntry(recipient, form.destination);
    const nextHistory = [
      nextEntry,
      ...recipientHistory.filter((item) => String(item.id) !== String(recipient.id)),
    ].slice(0, MAX_RECENT_RECIPIENTS);

    setRecipientHistory(nextHistory);
    try {
      window.localStorage.setItem(RECENT_RECIPIENTS_KEY, JSON.stringify(nextHistory));
    } catch {
      // Suggestion penerima tetap berfungsi selama modal terbuka jika storage tidak tersedia.
    }
  }

  return (
    <>
      <SummaryLines
        originName={form.originLocationName}
        destination={form.destination}
        shipmentCategory={form.shipmentCategory}
      />

      <fieldset className={`${styles.formSection} ${styles.prefixFieldset}`}>
        <legend>Sapaan Penerima</legend>
        <div className={styles.prefixRadioList}>
          {prefixOptions.map((option) => (
            <label key={option.label} className={form.recipientPrefix === option.value ? styles.prefixRadioSelected : ""}>
              <input
                type="radio"
                name="modal-prefix"
                value={option.value}
                checked={form.recipientPrefix === option.value}
                onChange={(event) => form.setRecipientPrefix(event.target.value)}
              />
              <span aria-hidden="true" />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className={styles.formSection}>
        <h2>Pilih Penerima</h2>
        <SearchPicker
          value={form.recipient}
          onChange={selectRecipient}
          searchFn={form.searchUsersByDestination}
          placeholder="Cari penerima di lokasi tujuan..."
          getSubtitle={getUserSubtitle}
          prefix={form.recipientPrefix}
        />

        {recentRecipients.length > 0 && (
          <div className={styles.recentRecipients}>
            <div className={styles.recentRecipientScroller}>
              {recentRecipients.map((recipient) => (
                <button
                  key={recipient.id}
                  type="button"
                  title={recipient.name}
                  className={form.recipient?.id === recipient.id ? styles.recentRecipientSelected : ""}
                  onClick={() => selectRecipient(recipient)}
                >
                  {getShortRecipientName(recipient.name)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className={styles.formSection}>
        <label className={styles.aliasFieldLabel}>
          <span>Nama Panggilan (Opsional)</span>
          <span className={styles.aliasLine}>
            {form.recipientPrefix && <strong>{form.recipientPrefix}</strong>}
            <input
              value={form.recipientAlias}
              onChange={(event) => form.setRecipientAlias(event.target.value)}
              placeholder="Masukkan nama panggilan"
            />
          </span>
        </label>
      </div>

      <div className={styles.modalActions}>
        <button type="button" onClick={onBack}><ArrowLeft size={16} /> Balik</button>
        <button type="button" disabled={!form.recipient?.id} onClick={onNext}>
          Lanjut, Informasi {form.shipmentCategory === "document" ? "Dokumen" : "Barang"} <ArrowRight size={16} />
        </button>
      </div>
    </>
  );
}

function StepThree({ form, onBack }) {
  const isDocument = form.shipmentCategory === "document";

  return (
    <>
      <SummaryLines
        originName={form.originLocationName}
        destination={form.destination}
        shipmentCategory={form.shipmentCategory}
        recipient={form.recipient}
      />

      <div className={styles.itemsSection}>
        <div className={styles.itemsHeading}>
          <div>
            <h2>Daftar {isDocument ? "Dokumen" : "Barang"}</h2>
            <p>Tambahkan minimal satu item pengiriman.</p>
          </div>
          <button type="button" onClick={form.openAddItemModal}>Tambah {isDocument ? "Dokumen" : "Barang"}</button>
        </div>

        <div className={styles.itemsList}>
          {form.items.length === 0 && !form.editingItem && (
            <div className={styles.itemsEmpty}>Belum ada item ditambahkan.</div>
          )}
          {form.items.map((item) => (
            <div className={styles.itemRow} key={item.id}>
              <span className={styles.itemThumbnail}>
                {item.imagePreviewUrl ? <img src={item.imagePreviewUrl} alt={item.item_name} /> : isDocument ? <FileText size={20} /> : <Package size={20} />}
              </span>
              <span>
                <strong>{item.item_name}</strong>
                <small>{isDocument ? "Dokumen" : `Jumlah: ${item.quantity}`}</small>
              </span>
              <button type="button" onClick={() => form.openEditItemModal(item)} aria-label="Edit item"><Edit3 size={15} /></button>
              <button type="button" onClick={() => form.removeItem(item.id)} aria-label="Hapus item"><Trash2 size={15} /></button>
            </div>
          ))}
        </div>

        {isDocument && form.items.length >= 2 && !form.editingItem && (
          <button
            type="button"
            className={styles.addItemBottomButton}
            onClick={form.openAddItemModal}
          >
            <Plus size={15} />
            Tambah Dokumen
          </button>
        )}

        {form.editingItem && (
          <ItemEditor
            key={form.editingItem.id}
            item={form.editingItem}
            shipmentCategory={form.shipmentCategory}
            onSave={form.handleSaveItem}
            onCancel={() => form.setEditingItem(null)}
          />
        )}
      </div>

      <div className={styles.formSection}>
        <label className={styles.textFieldLabel}>
          <span>Catatan Pengiriman (Opsional)</span>
          <textarea
            rows="3"
            value={form.notes}
            onChange={(event) => form.setNotes(event.target.value)}
            placeholder="Tambahkan catatan untuk pengiriman"
          />
        </label>
      </div>

      {form.formError && <div className={styles.formError}>{form.formError}</div>}

      <div className={styles.modalActions}>
        <button type="button" disabled={form.isSubmitting} onClick={onBack}><ArrowLeft size={16} /> Balik</button>
        <button type="button" disabled={form.isSubmitting || form.items.length === 0} onClick={form.handleSubmit}>
          {form.isSubmitting ? <Loader2 className="spin" size={16} /> : <Check size={16} />}
          {form.isSubmitting ? "Membuat..." : "Buat Pengiriman"}
        </button>
      </div>
    </>
  );
}

function SuccessStep({ shipment, onClose, onDetail, onCreateAnother }) {
  return (
    <div className={styles.successStep}>
      <span><CheckCircle2 size={28} /></span>
      <h2>Pengiriman berhasil dibuat</h2>
      <p>Shipment sudah tercatat dan menunggu proses dari PIC.</p>
      <div><small>Kode Shipment</small><strong>{shipment?.code || "-"}</strong></div>
      <div className={styles.successActions}>
        <button type="button" onClick={onDetail}>Lihat Detail</button>
        <button type="button" onClick={onClose}>Keluar</button>
      </div>
      <button type="button" onClick={onCreateAnother}>Buat pengiriman lain</button>
    </div>
  );
}

export default function DashboardCreateShipmentModal({ currentUser, onClose, onCreated, onOpenDetail }) {
  const [step, setStep] = useState(1);
  const form = useCreateShipmentForm(currentUser);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleEscape(event) {
      if (event.key === "Escape" && !form.isSubmitting) onClose();
    }

    window.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [form.isSubmitting, onClose]);

  function closeModal() {
    if (form.isSubmitting) return;
    if (form.createdShipment) onCreated?.();
    onClose();
  }

  function createAnother() {
    form.resetForm();
    setStep(1);
    window.setTimeout(() => document.querySelector(`.${styles.modalViewport}`)?.scrollTo({ top: 0 }), 0);
  }

  return (
    <div
      className={styles.modalViewport}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeModal();
      }}
    >
      <section className={styles.modalCard} role="dialog" aria-modal="true" aria-labelledby="create-shipment-title">
        <header className={styles.modalHeader}>
          <div>
            <h1 id="create-shipment-title">Buat Pengiriman Baru</h1>
            {/* {!form.createdShipment && <p>Lengkapi data pengiriman dalam tiga langkah sederhana.</p>} */}
          </div>
          {!form.createdShipment && <span>{step}/3</span>}
          <button type="button" onClick={closeModal} aria-label="Tutup modal"><X size={20} /></button>
        </header>

        {!form.createdShipment && (
          <div className={styles.progressTrack} aria-label={`Langkah ${step} dari 3`}>
            <i style={{ width: `${(step / 3) * 100}%` }} />
          </div>
        )}

        <div className={styles.modalBody}>
          {form.createdShipment ? (
            <SuccessStep
              shipment={form.createdShipment}
              onClose={closeModal}
              onDetail={() => onOpenDetail(form.createdShipment)}
              onCreateAnother={createAnother}
            />
          ) : (
            <>
              {step === 1 && <StepOne form={form} onNext={() => setStep(2)} onClose={closeModal} />}
              {step === 2 && <StepTwo form={form} onBack={() => setStep(1)} onNext={() => setStep(3)} />}
              {step === 3 && <StepThree form={form} onBack={() => setStep(2)} />}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
