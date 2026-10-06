import "./CreateShipmentStepThree.css";

import { ArrowLeft, Check, Edit3, FileText, Package, Plus, Trash2 } from "lucide-react";

import ShipmentItemEditor from "../ShipmentItemEditor";
import ShipmentSummary from "../ShipmentSummary";

export default function CreateShipmentStepThree({
  form,
  onSubmit,
  isSubmitting = false,
  submitStage = "",
  errorMessage = "",
}) {
  function handleSubmit() {
    if (!form.canSubmit || isSubmitting) {
      return;
    }

    onSubmit();
  }

  return (
    <>
      <ShipmentSummary
        origin={form.origin}
        destination={form.destination}
        shipmentCategory={form.shipmentCategory}
        recipient={form.recipient}
        recipientPrefix={form.recipientPrefix}
        recipientAlias={form.recipientAlias}
      />

      <section className="create-shipment-modal__items">
        <div className="create-shipment-modal__items-heading">
          <div>
            <h3>Daftar {form.isDocument ? "Dokumen" : "Barang"}</h3>

            <p>Tambahkan minimal satu item pengiriman.</p>
          </div>

          <button type="button" onClick={form.openAddItem}>
            <Plus size={15} />
            Tambah {form.isDocument ? "Dokumen" : "Barang"}
          </button>
        </div>

        <div className="create-shipment-modal__items-list">
          {form.items.length === 0 && !form.editingItem && (
            <div className="create-shipment-modal__items-empty">Belum ada item ditambahkan.</div>
          )}

          {form.items.map((item) => (
            <div key={item.id} className="create-shipment-modal__item-row">
              <span className="create-shipment-modal__item-thumbnail">
                {item.imagePreviewUrl ? (
                  <img src={item.imagePreviewUrl} alt={item.item_name} />
                ) : form.isDocument ? (
                  <FileText size={20} />
                ) : (
                  <Package size={20} />
                )}
              </span>

              <span className="create-shipment-modal__item-copy">
                <strong>{item.item_name}</strong>

                <small>{form.isDocument ? "Dokumen" : `Jumlah: ${item.quantity}`}</small>
              </span>

              <button type="button" aria-label="Edit item" onClick={() => form.openEditItem(item)}>
                <Edit3 size={15} />
              </button>

              <button
                type="button"
                aria-label="Hapus item"
                onClick={() => form.removeItem(item.id)}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>

        {form.items.length >= 2 && !form.editingItem && (
          <button
            type="button"
            className="create-shipment-modal__items-add-more"
            onClick={form.openAddItem}
          >
            <Plus size={15} aria-hidden="true" />
            Tambah {form.isDocument ? "Dokumen" : "Barang"}
          </button>
        )}

        {form.editingItem && (
          <ShipmentItemEditor
            key={form.editingItem.id}
            item={form.editingItem}
            shipmentCategory={form.shipmentCategory}
            onSave={form.saveItem}
            onCancel={form.closeItemEditor}
          />
        )}
      </section>

      <section className="create-shipment-modal__section">
        <label className="create-shipment-modal__field">
          <span>Catatan Pengiriman (Opsional)</span>

          <textarea
            rows="3"
            value={form.notes}
            placeholder="Tambahkan catatan untuk pengiriman"
            onChange={(event) => form.setNotes(event.target.value)}
          />
        </label>
      </section>

      {errorMessage && (
        <div className="create-shipment-modal__submit-error" role="alert">
          {errorMessage}
        </div>
      )}

      {isSubmitting && (
        <div className="create-shipment-modal__submit-status" role="status">
          {submitStage === "uploading" ? "Mengupload gambar..." : "Membuat pengiriman..."}
        </div>
      )}

      <div className="create-shipment-modal__actions">
        <button type="button" disabled={isSubmitting} onClick={() => form.setStep(2)}>
          <ArrowLeft size={16} />
          Balik
        </button>

        <button type="button" disabled={!form.canSubmit || isSubmitting} onClick={handleSubmit}>
          <Check size={16} />

          {submitStage === "uploading"
            ? "Mengupload..."
            : submitStage === "creating"
              ? "Membuat..."
              : "Buat Pengiriman"}
        </button>
      </div>
    </>
  );
}
