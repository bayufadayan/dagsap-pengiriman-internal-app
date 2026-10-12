import { ListChecks, MapPin, Truck } from "lucide-react";

export default function DriverActiveTrip({ box, onViewShipments }) {
  if (!box) {
    return null;
  }

  return (
    <section className="driver-active-trip" aria-labelledby="driver-active-trip-title">
      <div className="driver-active-trip__summary">
        <span className="driver-active-trip__icon" aria-hidden="true">
          <Truck size={28} />
        </span>
        <div>
          <span className="driver-active-trip__eyebrow">Sedang dibawa</span>
          <h2 id="driver-active-trip-title">{box.name}</h2>
          <p>
            {box.code} · {box.shipment_count} kiriman
          </p>
        </div>
      </div>

      <div className="driver-active-trip__actions">
        <button type="button" onClick={() => onViewShipments(box)}>
          <ListChecks size={17} aria-hidden="true" />
          Lihat daftar kiriman
        </button>
        <button
          type="button"
          className="driver-active-trip__complete"
          disabled
          title="Aksi tersedia setelah integrasi endpoint berikutnya"
        >
          <MapPin size={17} aria-hidden="true" />
          Tandai selesai
        </button>
      </div>

      <p className="driver-active-trip__route">
        Dari <strong>{box.location?.name ?? "-"}</strong> ke{" "}
        <strong>{box.destination_location?.name ?? "-"}</strong>
      </p>
    </section>
  );
}
