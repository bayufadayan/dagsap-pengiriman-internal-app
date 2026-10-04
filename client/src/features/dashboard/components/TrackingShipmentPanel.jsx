import "./TrackingShipmentPanel.css";

import {
  ArrowRight,
  AtSign,
  CircleCheck,
  Clock3,
  FileText,
  MapPin,
  Package,
  Truck,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import formatCreatedAt from "@/utils/formatCreatedAt";

import { getStatusDetails } from "../helper/userDashboardHelper";

export default function TrackingShipmentPanel({ trackingPanel }) {
  const [activeTab, setActiveTab] = useState("outgoing");
  const outgoing = trackingPanel?.outgoing ?? {
    total: 0,
    shipments: [],
  };
  const incoming = trackingPanel?.incoming ?? {
    total: 0,
    shipments: [],
  };
  const activeGroup = activeTab === "outgoing" ? outgoing : incoming;
  const shipment = activeGroup.shipments?.[0];

  if (!shipment) {
    return (
      <div className="tracking-shipment-panel__empty">Belum ada kiriman aktif untuk dilacak.</div>
    );
  }

  const status = getStatusDetails(shipment.status);
  const events = shipment.tracking_preview?.events ?? [];
  const nextStep = shipment.tracking_preview?.next_step;
  const items = shipment.items ?? [];
  const firstItemName = items[0]?.name ?? "Isi kiriman tidak tersedia";
  const otherItemCount = Math.max(items.length - 1, 0);
  const sortedEvents = [...events].reverse();

  function getEventIcon(eventType) {
    if (eventType === "ON_THE_WAY") {
      return Truck;
    }

    if (eventType === "AT_TRANSIT" || eventType === "AT_DESTINATION") {
      return MapPin;
    }

    return CircleCheck;
  }

  return (
    <div className={`tracking-shipment-panel tracking-shipment-panel--${activeTab}`}>
      <div className="tracking-shipment-panel__tabs" role="group" aria-label="Jenis tracking">
        <button
          type="button"
          aria-pressed={activeTab === "outgoing"}
          onClick={() => setActiveTab("outgoing")}
        >
          Kiriman Saya
          <span>{outgoing.total}</span>
        </button>

        <button
          type="button"
          aria-pressed={activeTab === "incoming"}
          onClick={() => setActiveTab("incoming")}
        >
          Kiriman Masuk
          <span>{incoming.total}</span>
        </button>
      </div>

      <div className="tracking-shipment-panel__content">
        <div className="tracking-shipment-panel__shipment">
          <span className="tracking-shipment-panel__shipment-icon" aria-hidden="true">
            {shipment.category === "document" ? <FileText size={27} /> : <Package size={27} />}
          </span>

          <div>
            <small>Kode pengiriman</small>
            <strong>{shipment.code}</strong>

            <span>
              {firstItemName}
              {otherItemCount > 0 && ` +${otherItemCount} lainnya`}
            </span>
          </div>
        </div>

        <dl className="tracking-shipment-panel__people">
          <div>
            <dt>Dari</dt>
            <dd>
              <strong>{shipment.sender?.name ?? "-"}</strong>
              <small>
                <AtSign size={13} />
                {shipment.origin_location?.name ?? "-"}
              </small>
            </dd>
          </div>

          <div>
            <dt>Kepada</dt>
            <dd>
              <strong>{shipment.recipient?.name ?? "-"}</strong>
              <small>
                <AtSign size={13} />
                {shipment.destination_location?.name ?? "-"}
              </small>
            </dd>
          </div>
        </dl>

        <div className="tracking-shipment-panel__status">
          <strong>Status kiriman</strong>
          <span
            className={`tracking-shipment-panel__status-badge tracking-shipment-panel__status-badge--${status.variant}`}
          >
            {status.label}
          </span>
        </div>

        {events.length > 0 && (
          <ol className="tracking-shipment-panel__timeline">
            {sortedEvents.map((event, index) => {
              const EventIcon = getEventIcon(event.event_type);
              const isLatest = index === 0;
              
              return (
                <li
                  key={event.id}
                  className={isLatest ? "tracking-shipment-panel__timeline-item--latest" : ""}
                >
                  <span className="tracking-shipment-panel__timeline-icon" aria-hidden="true">
                    <EventIcon size={15} />
                  </span>

                  <div>
                    <div className="tracking-shipment-panel__timeline-heading">
                      <strong>{event.title}</strong>

                      <time dateTime={event.occurred_at}>{formatCreatedAt(event.occurred_at)}</time>
                    </div>

                    <p>{event.description}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {nextStep && (
          <div className="tracking-shipment-panel__next-step">
            <Clock3 size={17} aria-hidden="true" />

            <div>
              <small>Selanjutnya</small>
              <strong>{nextStep.title}</strong>
              <span>{nextStep.description}</span>
            </div>
          </div>
        )}

        <Link className="tracking-shipment-panel__detail" to={`/shipments/${shipment.id}`}>
          Lihat detail
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
