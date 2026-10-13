import "../pic/PicBoxCard.css";
import "./DriverBoxCard.css";

import { AtSign, Box, Camera, ListChecks, MapPin, PackageX, Truck } from "lucide-react";

import { BOX_STATUS_CONFIG } from "@/lib/constants/mappingLabels";

export default function DriverBoxCard({ box, onViewShipments, onViewProof, onPickup, onComplete }) {
  const status = BOX_STATUS_CONFIG[box.status] ?? {
    label: box.status || "Status tidak diketahui",
    icon: Box,
    tone: "locked",
  };
  const StatusIcon = status.icon;
  const hasSecondaryAction =
    box.dashboard_status === "carrying" || box.dashboard_status === "completed";

  return (
    <div className="pic-box-card-stack">
      <article className="pic-box-card" aria-label={box.name + ", " + status.label}>
        <span className={"pic-box-card__ribbon pic-box-card__ribbon--" + status.tone}>
          <StatusIcon size={12} aria-hidden="true" />
          {status.label}
        </span>

        <div className="pic-box-card__content">
          <button
            type="button"
            className="pic-box-card__open-area"
            aria-label={"Lihat kiriman dalam " + box.name}
            onClick={() => onViewShipments(box)}
          >
            <span className="pic-box-card__visual" aria-hidden="true">
              <Box size={30} />
            </span>
            <span className="pic-box-card__name">{box.name}</span>
            <span className="pic-box-card__code">{box.code}</span>
          </button>

          <span className={"pic-box-card__destination pic-box-card__destination--" + status.tone}>
            Tujuan:
            <span>
              <AtSign size={12} aria-hidden="true" />
              {box.destination_location?.code ?? "-"}
            </span>
          </span>

          <span className="pic-box-card__shipment-count">
            Isi box <strong>{box.shipment_count}</strong> kiriman
          </span>
        </div>

        <div className="pic-box-card__actions">
          {box.dashboard_status === "assigned" && (
            <button
              type="button"
              className="driver-box-card__primary-action"
              onClick={() => onPickup(box)}
            >
              <Truck size={14} aria-hidden="true" />
              Pickup Sekarang
            </button>
          )}

          {box.dashboard_status === "carrying" && (
            <button
              type="button"
              className="driver-box-card__primary-action"
              onClick={() => onComplete(box)}
              disabled={!box.trip?.id || Boolean(box.trip?.arrived_at)}
            >
              <MapPin size={14} aria-hidden="true" />
              {box.trip?.arrived_at ? "Sudah Tiba" : "Tandai Selesai"}
            </button>
          )}

          <div
            className={
              "driver-box-card__action-row" +
              (hasSecondaryAction ? "" : " driver-box-card__action-row--single")
            }
          >
            <button type="button" onClick={() => onViewShipments(box)}>
              <ListChecks size={14} aria-hidden="true" />
              Lihat Shipment
            </button>

            {box.dashboard_status === "carrying" && (
              <button
                type="button"
                className="driver-box-card__cancel-action"
                disabled
                title="Aksi tersedia setelah integrasi endpoint berikutnya"
              >
                <PackageX size={14} aria-hidden="true" />
                Ajukan Pembatalan
              </button>
            )}

            {box.dashboard_status === "completed" && (
              <button type="button" onClick={() => onViewProof(box)}>
                <Camera size={14} aria-hidden="true" />
                Lihat Bukti Foto
              </button>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
