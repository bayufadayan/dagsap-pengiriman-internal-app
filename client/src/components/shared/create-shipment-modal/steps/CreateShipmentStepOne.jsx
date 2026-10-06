import "./CreateShipmentStepOne.css";

import { ArrowRight, FileText, Package } from "lucide-react";

import ShipmentCategoryCard from "../ShipmentCategoryCard";
import ShipmentRoutePicker from "../ShipmentRoutePicker";

export default function CreateShipmentStepOne({ form, onCancel }) { 
  return (
    <>
      <div className="create-shipment-modal__intro">
        <h3>Pilih lokasi pengiriman</h3>

        <p>Tentukan lokasi asal dan tujuan pengiriman.</p>
      </div>

      <ShipmentRoutePicker
        origin={form.origin}
        destination={form.destination}
        isOriginEditable={form.isOriginEditable}
        onOriginEdit={() => form.setIsOriginEditable((current) => !current)}
        onOriginChange={form.setOrigin}
        onDestinationChange={form.setDestination}
      />

      <section className="create-shipment-modal__section">
        <h3>Jenis Paket</h3>

        <div className="create-shipment-modal__category-grid">
          <ShipmentCategoryCard
            icon={FileText}
            label="Dokumen"
            description="Surat, berkas, invoice"
            value="document"
            selected={form.shipmentCategory === "document"}
            onChange={form.setShipmentCategory}
          />

          <ShipmentCategoryCard
            icon={Package}
            label="Barang"
            description="Paket atau produk fisik"
            value="goods"
            selected={form.shipmentCategory === "goods"}
            onChange={form.setShipmentCategory}
          />
        </div>
      </section>

      <div className="create-shipment-modal__actions">
        <button type="button" onClick={onCancel}>
          Batal
        </button>

        <button type="button" disabled={!form.canContinueStepOne} onClick={() => form.setStep(2)}>
          Lanjut, Pilih Penerima
          <ArrowRight size={16} />
        </button>
      </div>
    </>
  );
}
