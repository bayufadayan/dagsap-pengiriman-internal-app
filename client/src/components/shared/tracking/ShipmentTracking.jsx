import "./ShipmentTracking.css";

import formatCreatedAt from "@/utils/formatCreatedAt";

export default function ShipmentTracking({
  events = [],
  nextStep,
  headingId = "shipment-tracking-title",
  actorPrefix = "",
}) {
  const entries = nextStep ? [{ ...nextStep, id: "next-step", status: "suggestion" }, ...events] : events;

  return (
    <section className="shipment-tracking" aria-labelledby={headingId}>
      <h2 id={headingId} className="shipment-tracking__title">
        Riwayat aktivitas
      </h2>

      {entries.length > 0 ? (
        <ol className="shipment-tracking__list">
          {entries.map((event, index) => {
            const isSuggestion = event.status === "suggestion";
            const isLatest = event.status === "latest" || (!event.status && index === 0);
            const itemStatus = isSuggestion ? "suggested" : isLatest ? "latest" : "past";
            const dateTime = event.created_at ?? event.dateTime;
            const timeLabel = event.time ?? (event.created_at ? formatCreatedAt(event.created_at) : "");

            return (
              <li
                key={event.id ?? event.dateTime ?? `${event.title}-${index}`}
                className={`shipment-tracking__item shipment-tracking__item--${itemStatus}`}
              >
                <span className="shipment-tracking__marker" aria-hidden="true" />

                <div className="shipment-tracking__entry">
                  {isSuggestion && (
                    <p className="shipment-tracking__suggestion-label">Tahap berikutnya</p>
                  )}

                  <div className="shipment-tracking__entry-heading">
                    <h3 className="shipment-tracking__entry-title">{event.title}</h3>
                    {timeLabel && <time dateTime={dateTime}>{timeLabel}</time>}
                  </div>

                  {event.description && (
                    <p className="shipment-tracking__entry-description">{event.description}</p>
                  )}

                  {event.proofHref ? (
                    <a className="shipment-tracking__entry-proof" href={event.proofHref}>
                      {event.proofLabel ?? "Lihat bukti pengiriman"}
                    </a>
                  ) : (
                    event.actor &&
                    !isSuggestion && (
                      <p className="shipment-tracking__entry-actor">
                        {actorPrefix}
                        {event.actor}
                      </p>
                    )
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="shipment-tracking__empty">Aktivitas kiriman belum tersedia.</p>
      )}
    </section>
  );
}
