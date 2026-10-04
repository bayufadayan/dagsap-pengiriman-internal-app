import "./ShipmentJourneyHistory.css";

import { Box, Camera, Route, Truck } from "lucide-react";

export default function ShipmentJourneyHistory({
  boxes = [],
  trips = [],
  proofs = [],
  proofTotal = 0,
  headingAs: Heading = "h2",
  cardHeadingAs: CardHeading = "h3",
}) {
  return (
    <section className="shipment-journey" aria-labelledby="shipment-journey-title">
      <header className="shipment-journey__heading">
        <Route size={19} aria-hidden="true" />
        <div>
          <Heading id="shipment-journey-title">Riwayat perjalanan</Heading>
          <p>Box, trip driver, dan bukti penerimaan kiriman.</p>
        </div>
      </header>

      <div className="shipment-journey__grid">
        <article className="shipment-journey__card">
          <span className="shipment-journey__ribbon">{boxes.length} riwayat</span>
          <header>
            <Box size={18} aria-hidden="true" />
            <CardHeading>Box</CardHeading>
          </header>

          {boxes.length > 0 ? (
            <div className="shipment-journey__list">
              {boxes.map((box, index) => (
                <div key={`${box.code}-${index}`}>
                  <strong>{box.code}</strong>
                  <span>{box.name ?? "-"}</span>
                  <small>{box.status}</small>
                </div>
              ))}
            </div>
          ) : (
            <p>Belum ada riwayat box.</p>
          )}
        </article>

        <article className="shipment-journey__card">
          <span className="shipment-journey__ribbon">{trips.length} riwayat</span>
          <header>
            <Truck size={18} aria-hidden="true" />
            <CardHeading>Trip driver</CardHeading>
          </header>

          {trips.length > 0 ? (
            <div className="shipment-journey__list">
              {trips.map((trip, index) => (
                <div key={`${trip.code}-${index}`}>
                  <strong>{trip.name}</strong>
                  {trip.driver && <span>Driver: {trip.driver.name}</span>}
                  <small>{trip.status}</small>
                </div>
              ))}
            </div>
          ) : (
            <p>Belum ada perjalanan driver.</p>
          )}
        </article>

        <article className="shipment-journey__card">
          <span className="shipment-journey__ribbon">{proofTotal} bukti</span>
          <header>
            <Camera size={18} aria-hidden="true" />
            <CardHeading>Bukti penerimaan</CardHeading>
          </header>

          {proofs.length > 0 ? (
            <div className="shipment-journey__proof-list">
              {proofs.map((proof, index) => (
                <a
                  className="shipment-journey__proof"
                  key={proof.id ?? `${proof.file_url}-${index}`}
                  href={proof.file_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <img
                    src={proof.file_url}
                    alt={`Bukti penerimaan ${index + 1}`}
                    loading="lazy"
                  />
                  <div>
                    <strong>Bukti {index + 1}</strong>
                    {proof.uploaded_by && <span>Diunggah oleh {proof.uploaded_by}</span>}
                    {proof.notes && <small>{proof.notes}</small>}
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <p>Belum ada bukti penerimaan.</p>
          )}
        </article>
      </div>
    </section>
  );
}
