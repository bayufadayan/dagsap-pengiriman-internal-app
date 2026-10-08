import "../pic/PicBoxCard.css";
import "./DriverBoxCard.css";

import {
  AtSign,
  Box,
  Camera,
  CheckCircle2,
  ListChecks,
  MapPin,
  PackageCheck,
  PackageX,
  Truck,
} from "lucide-react";

const STATUS_CONFIG = {
  assigned: {
    label: "Siap dijemput",
    icon: PackageCheck,
    tone: "locked",
  },
  carried: {
    label: "Dibawa driver",
    icon: Truck,
    tone: "picked_up",
  },
  completed: {
    label: "Selesai",
    icon: CheckCircle2,
    tone: "completed",
  },
};

export default function DriverBoxCard({
  box,
  onPickup,
  onComplete,
  onCancel,
  onViewShipments,
  onViewProof,
}) {
  const status = STATUS_CONFIG[box.status] ?? STATUS_CONFIG.assigned;
  const StatusIcon = status.icon;

  const hasSecondaryAction = box.status === "carried" || box.status === "completed";

  return (
    <div className="pic-box-card-stack">
      <article className="pic-box-card" aria-label={box.name + ", " + status.label}>
        <span
          className={"pic-box-card__ribbon pic-box-card__ribbon--" + status.tone}
        >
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

          <span
            className={
              "pic-box-card__destination pic-box-card__destination--" + status.tone
            }
          >
            Tujuan:
            <span>
              <AtSign size={12} aria-hidden="true" />
              {box.destination.code}
            </span>
          </span>

          <span className="pic-box-card__shipment-count">
            Isi box <strong>{box.shipments.length}</strong> kiriman
          </span>
        </div>

        <div className="pic-box-card__actions">
          {box.status === "assigned" && (
            <button
              type="button"
              className="driver-box-card__primary-action"
              onClick={() => onPickup(box)}
            >
              <Truck size={14} aria-hidden="true" />
              Pickup Sekarang
            </button>
          )}

          {box.status === "carried" && (
            <button
              type="button"
              className="driver-box-card__primary-action"
              onClick={() => onComplete(box)}
            >
              <MapPin size={14} aria-hidden="true" />
              Tandai Selesai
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

            {box.status === "carried" && (
              <button
                type="button"
                className="driver-box-card__cancel-action"
                onClick={() => onCancel(box)}
              >
                <PackageX size={14} aria-hidden="true" />
                Ajukan Pembatalan
              </button>
            )}

            {box.status === "completed" && (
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
