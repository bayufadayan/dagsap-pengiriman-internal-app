import "./ShipmentDeliveryProof.css";

import { Camera, ImageOff } from "lucide-react";

export default function ShipmentDeliveryProof({ proofs = [] }) {
  return (
    <section className="shipment-delivery-proof" aria-labelledby="shipment-proof-title">
      <div className="shipment-delivery-proof__heading">
        <h2 id="shipment-proof-title">Bukti penerimaan</h2>

        <span>{proofs.length} bukti</span>
      </div>

      {proofs.length > 0 ? (
        <ul className="shipment-delivery-proof__list">
          {proofs.map((proof) => (
            <li key={proof.id}>
              <a
                className="shipment-delivery-proof__item"
                href={proof.file_url}
                target="_blank"
                rel="noreferrer"
              >
                <span className="shipment-delivery-proof__thumbnail">
                  {proof.file_url ? (
                    <img src={proof.file_url} alt="" />
                  ) : (
                    <ImageOff size={20} aria-hidden="true" />
                  )}
                </span>

                <span className="shipment-delivery-proof__copy">
                  <strong>Bukti penerimaan</strong>

                  <small>Diunggah oleh {proof.uploaded_by ?? "-"}</small>

                  {proof.notes && <span>{proof.notes}</span>}
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <div className="shipment-delivery-proof__empty" role="status">
          <Camera size={20} aria-hidden="true" />
          <span>Belum ada bukti penerimaan.</span>
        </div>
      )}
    </section>
  );
}
