import "./TrackingShipmentPanel.css";

import {
  ArrowRight,
  AtSign,
  CircleCheck,
  Clock3,
  MapPin,
  Truck,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import MySearchSelectField from "@/components/ui/MySearchSelectField";
import formatCreatedAt from "@/utils/formatCreatedAt";

import { getStatusDetails } from "../../helper/userDashboardHelper";
import ShipmentItemsModal from "./ShipmentItemsModal";
import ShipmentItemsPreview from "./ShipmentItemsPreview";

export default function TrackingShipmentPanel({ trackingPanel }) {
  const [activeTab, setActiveTab] = useState("outgoing");
  const [selectedShipmentByTab, setSelectedShipmentByTab] = useState({
    outgoing: null,
    incoming: null,
  });
  const [isItemsOpen, setIsItemsOpen] = useState(false);
  const outgoing = trackingPanel?.outgoing ?? {
    total: 0,
    shipments: [],
  };
  const incoming = trackingPanel?.incoming ?? {
    total: 0,
    shipments: [],
  };

  const activeGroup = activeTab === "outgoing" ? outgoing : incoming;
  const selectedShipmentId = selectedShipmentByTab[activeTab];
  const shipment =
    activeGroup.shipments?.find((item) => String(item.id) === String(selectedShipmentId)) ??
    activeGroup.shipments?.[0];
  const shipmentOptions = (activeGroup.shipments ?? []).map((item) => {
    const personName = activeTab === "outgoing" ? item.recipient?.name : item.sender?.name;
    const firstItem = item.items?.[0]?.name ?? item.items?.[0]?.item_name ?? "Isi kiriman";
    const otherCount = Math.max((item.items?.length ?? 0) - 1, 0);

    return {
      value: item.id,
      label: item.code,
      shipment: item,
      personName,
      itemSummary: otherCount > 0 ? `${firstItem} +${otherCount} lainnya` : firstItem,
    };
  });

  const selectedShipmentOption =
    shipmentOptions.find((option) => String(option.value) === String(shipment?.id)) ?? null;

  function handleShipmentChange(option) {
    setSelectedShipmentByTab((current) => ({
      ...current,
      [activeTab]: option?.value ?? null,
    }));
  }

  function renderShipmentPickerValue(option) {
    return (
      <div className="tracking-shipment-panel__shipment-selected">
        <span className="tracking-shipment-panel__shipment-selected-copy">
          <small>Kode pengiriman</small>
          <strong>{option.label}</strong>
          <span>{option.itemSummary}</span>
        </span>
      </div>
    );
  }

  const status = shipment ? getStatusDetails(shipment.status) : null;
  const events = shipment?.tracking_preview?.events ?? [];
  const nextStep = shipment?.tracking_preview?.next_step;
  const items = shipment?.items ?? [];
  const firstItemName = items[0]?.name ?? items[0]?.item_name ?? "Isi kiriman tidak tersedia";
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
        {!shipment ? (
          <div className="tracking-shipment-panel__empty">
            Belum ada kiriman aktif untuk dilacak.
          </div>
        ) : (
          <>
            <div className="tracking-shipment-panel__shipment z-3">
              {activeGroup.shipments.length > 1 ? (
                <>
                  <ShipmentItemsPreview
                    items={items}
                    category={shipment.category}
                    variant="tracking"
                    className="tracking-shipment-panel__shipment-media--select"
                    onClick={() => setIsItemsOpen(true)}
                  />

                  <MySearchSelectField
                    label="Pilih kode pengiriman"
                    showLabel={false}
                    className="tracking-shipment-panel__shipment-select"
                    value={selectedShipmentOption}
                    options={shipmentOptions}
                    isSearchable={false}
                    menuPosition="fixed"
                    onChange={handleShipmentChange}
                    formatOptionLabel={(option, { context }) => {
                      if (context === "value") {
                        return renderShipmentPickerValue(option);
                      }

                      return (
                        <div className="tracking-shipment-panel__shipment-option">
                          <div className="tracking-shipment-panel__shipment-option-top">
                            <strong>{option.label}</strong>

                            <span>{activeTab === "outgoing" ? "Kepada" : "Dari"}</span>
                          </div>

                          <span className="tracking-shipment-panel__shipment-option-person">
                            {option.personName ?? "-"}
                          </span>

                          <small>{option.itemSummary}</small>
                        </div>
                      );
                    }}
                  />
                </>
              ) : (
                <div className="tracking-shipment-panel__shipment-selected">
                  <ShipmentItemsPreview
                    items={items}
                    category={shipment.category}
                    variant="tracking"
                    onClick={() => setIsItemsOpen(true)}
                  />

                  <span className="tracking-shipment-panel__shipment-selected-copy">
                    <small>Kode pengiriman</small>
                    <strong>{shipment.code}</strong>
                    <span>
                      {firstItemName}
                      {otherItemCount > 0 && ` +${otherItemCount} lainnya`}
                    </span>
                  </span>
                </div>
              )}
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
                          <time dateTime={event.occurred_at}>
                            {formatCreatedAt(event.occurred_at)}
                          </time>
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
          </>
        )}
      </div>

      {isItemsOpen && <ShipmentItemsModal items={items} onClose={() => setIsItemsOpen(false)} />}
    </div>
  );
}
