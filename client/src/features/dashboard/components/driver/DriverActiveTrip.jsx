import { ListChecks, MapPin, Truck } from "lucide-react";

export default function DriverActiveTrip({ boxes = [], onViewShipments, onComplete }) {
  if (boxes.length === 0) {
    return null;
  }

  return (
    <section className="driver-active-trips" aria-labelledby="driver-active-trips-title">
      <header className="driver-active-trips__header">
        <div>
          <h2 id="driver-active-trips-title">Trip aktif</h2>
          <p>Box yang sedang Anda bawa ke lokasi tujuan.</p>
        </div>
        <strong>{boxes.length} trip aktif</strong>
      </header>

      <div className="driver-active-trips__grid">
        {boxes.map((box, index) => {
          const tripKey = box.trip?.id ?? box.id ?? index;
          const tripTitleId = `driver-active-trip-${tripKey}`;

          return (
            <article key={tripKey} className="driver-active-trip" aria-labelledby={tripTitleId}>
              <div className="driver-active-trip__summary">
                <span className="driver-active-trip__icon" aria-hidden="true">
                  <Truck size={26} />
                </span>
                <div className="driver-active-trip__identity">
                  <span className="driver-active-trip__eyebrow">
                    {boxes.length > 1 ? `Trip ${index + 1} dari ${boxes.length}` : "Sedang dibawa"}
                  </span>
                  <h3 id={tripTitleId}>{box.name}</h3>
                  <p>
                    {box.code} <span aria-hidden="true">·</span> {box.shipment_count} kiriman
                  </p>
                </div>
              </div>

              <p className="driver-active-trip__route">
                <MapPin size={16} aria-hidden="true" />
                <span>
                  Dari <strong>{box.location?.name ?? "-"}</strong> ke{" "}
                  <strong>{box.destination_location?.name ?? "-"}</strong>
                </span>
              </p>

              <div className="driver-active-trip__actions">
                <button
                  type="button"
                  className="driver-active-trip__view-button"
                  aria-haspopup="dialog"
                  aria-label={`Lihat daftar kiriman ${box.name}`}
                  onClick={() => onViewShipments(box)}
                >
                  <ListChecks size={17} aria-hidden="true" />
                  Lihat daftar kiriman
                </button>
                <button
                  type="button"
                  className="driver-active-trip__complete"
                  onClick={() => onComplete(box)}
                  disabled={!box.trip?.id || Boolean(box.trip?.arrived_at)}
                  aria-label={box.trip?.arrived_at ? `${box.name} sudah tiba` : `Tandai selesai ${box.name}`}
                >
                  <MapPin size={17} aria-hidden="true" />
                  {box.trip?.arrived_at ? "Sudah tiba" : "Tandai selesai"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
