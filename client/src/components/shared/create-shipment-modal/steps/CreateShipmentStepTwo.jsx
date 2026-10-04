import { ArrowLeft, ArrowRight } from "lucide-react";

import ShipmentSearchField from "../ShipmentSearchField";
import ShipmentSummary from "../ShipmentSummary";

const PREFIX_OPTIONS = [
  {
    value: "Bapak",
    label: "Bapak",
  },
  {
    value: "Ibu",
    label: "Ibu",
  },
  {
    value: "",
    label: "Tanpa Sapaan",
  },
];

export default function CreateShipmentStepTwo({ form }) {
  return (
    <>
      <ShipmentSummary
        origin={form.origin}
        destination={form.destination}
        shipmentCategory={form.shipmentCategory}
      />

      <fieldset className="create-shipment-modal__prefix">
        <legend>Sapaan Penerima</legend>

        <div className="create-shipment-modal__prefix-list">
          {PREFIX_OPTIONS.map((option) => (
            <label
              key={option.label}
              className={`create-shipment-modal__prefix-option${
                form.recipientPrefix === option.value
                  ? " create-shipment-modal__prefix-option--selected"
                  : ""
              }`}
            >
              <input
                type="radio"
                name="create-shipment-prefix"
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

      <section className="create-shipment-modal__section">
        <h3>Pilih Penerima</h3>

        <ShipmentSearchField
          value={form.recipient}
          onChange={form.setRecipient}
          prefix={form.recipientPrefix}
          placeholder="Cari penerima di lokasi tujuan..."
        />

        <p className="create-shipment-modal__hint">
          Nanti field ini kita sambungkan ke pencarian user berdasarkan lokasi tujuan.
        </p>
      </section>

      <section className="create-shipment-modal__section">
        <label className="create-shipment-modal__field">
          <span>Nama Panggilan (Opsional)</span>

          <div className="create-shipment-modal__alias">
            {form.recipientPrefix && <strong>{form.recipientPrefix}</strong>}

            <input
              type="text"
              value={form.recipientAlias}
              placeholder="Masukkan nama panggilan"
              onChange={(event) => form.setRecipientAlias(event.target.value)}
            />
          </div>
        </label>
      </section>

      <div className="create-shipment-modal__actions">
        <button type="button" onClick={() => form.setStep(1)}>
          <ArrowLeft size={16} />
          Balik
        </button>

        <button type="button" disabled={!form.canContinueStepTwo} onClick={() => form.setStep(3)}>
          Lanjut, Informasi {form.isDocument ? "Dokumen" : "Barang"}
          <ArrowRight size={16} />
        </button>
      </div>
    </>
  );
}
