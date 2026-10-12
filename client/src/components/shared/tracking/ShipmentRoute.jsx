import RouteMotion from "./RouteMotions";

export default function ShipmentRoute({
  stops = [],
  headingId = "shipment-route-title",
  title = "Riwayat rute",
  description,
  headingAs: Heading = "h2",
}) {
  return (
    <section className="shipment-route" aria-labelledby={headingId}>
      <Heading id={headingId} className="shipment-route__title">
        {title}
      </Heading>

      {description && <p className="shipment-route__description">{description}</p>}

      {stops.length > 0 ? (
        <ol
          className={`shipment-route__list${stops.length > 4 ? " shipment-route__list--wrap" : ""}`}
          style={{
            "--shipment-route-stop-count": stops.length,
            "--shipment-route-track-width": `${12 + Math.min(stops.length, 4) * 8}rem`,
          }}
        >
          {stops.map((stop, index) => (
            <li
              key={`${stop.location_id ?? stop.place ?? stop.label}-${index}`}
              className={`shipment-route__stop shipment-route__stop--${stop.status}${
                stop.line ? ` shipment-route__stop--line-${stop.line}` : ""
              }${stop.lastKnown ? " shipment-route__stop--last-known" : ""}`}
            >
              <span className="shipment-route__marker" aria-hidden="true" />
              {stop.line === "moving" && <RouteMotion />}
              <span className="shipment-route__label">{stop.label}</span>
              <span className="shipment-route__place">{stop.place}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="shipment-route__empty">Rute kiriman belum tersedia.</p>
      )}
    </section>
  );
}
