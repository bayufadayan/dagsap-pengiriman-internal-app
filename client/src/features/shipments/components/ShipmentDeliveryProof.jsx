import "./ShipmentDeliveryProof.css";

import { Camera } from "lucide-react";

export default function ShipmentDeliveryProof({ proofs = [] }) {
  return (
    <section className="shipment-delivery-proof" aria-labelledby="shipment-delivery-proof-title">
      <div className="shipment-delivery-proof__heading">
        <h2 id="shipment-delivery-proof-title">Bukti pengiriman</h2>

        <span>{proofs.length} foto</span>
      </div>

      {proofs.length > 0 ? (
        <ul className="shipment-delivery-proof__list">
          {proofs.map((proof, index) => {
            const OverviewTag = proof.file_url ? "a" : "div";

            const overviewProps = proof.file_url
              ? {
                  href: proof.file_url,
                  target: "_blank",
                  rel: "noreferrer",
                  "aria-label": `Lihat bukti pengiriman ${index + 1}`,
                }
              : {};

            return (
              <li key={proof.id ?? `${proof.file_url}-${index}`}>
                <OverviewTag className="shipment-delivery-proof__overview" {...overviewProps}>
                  <span className="shipment-delivery-proof__photo">
                    {proof.file_url ? (
                      <img src={proof.file_url} alt="" loading="lazy" />
                    ) : (
                      <>
                        <Camera size={19} aria-hidden="true" />

                        <span>Foto</span>
                      </>
                    )}
                  </span>

                  <div className="shipment-delivery-proof__info">
                    <h3>Bukti penerimaan</h3>

                    {proof.notes && <p>{proof.notes}</p>}
                  </div>
                </OverviewTag>

                <p className="shipment-delivery-proof__actor">
                  Foto oleh <strong>{proof.uploaded_by ?? "-"}</strong>
                </p>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="shipment-delivery-proof__empty">Belum ada bukti pengiriman.</p>
      )}
    </section>
  );
}
