import "./ShipmentTracking.css";

import formatDateTime from "@/utils/formatDateTime";

export default function ShipmentTracking({
  events = [],
  nextStep,
  headingId = "shipment-tracking-title",
  actorPrefix = "",
  headingAs: Heading = "h2",
  eventHeadingAs: EventHeading = "h3",
}) {
  const entries = nextStep
    ? [{ ...nextStep, id: "next-step", status: "suggestion" }, ...events]
    : events;
  const latestEventIndex = entries.findIndex((event) => event.status !== "suggestion");

  return (
    <section className="shipment-tracking" aria-labelledby={headingId}>
      <Heading id={headingId} className="shipment-tracking__title">
        Riwayat aktivitas
      </Heading>

      {entries.length > 0 ? (
        <ol className="shipment-tracking__list">
          {entries.map((event, index) => {
            const isSuggestion = event.status === "suggestion";
            const isLatest =
              event.status === "latest" || (!event.status && index === latestEventIndex);
            const itemStatus = isSuggestion ? "suggested" : isLatest ? "latest" : "past";
            const dateTime = event.created_at ?? event.dateTime;
            const timeLabel =
              event.time ?? (event.created_at ? formatDateTime(event.created_at) : "");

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
                    <EventHeading className="shipment-tracking__entry-title">
                      {event.title}
                    </EventHeading>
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
