import "./PicBoxCard.css";

import {
  AtSign,
  Box,
  EditIcon,
  PackageCheck,
  PackagePlus,
  Truck,
  UserPlus,
  UserX,
} from "lucide-react";

import { BOX_STATUS_CONFIG } from "@/lib/constants/mappingLabels";
import formatDateTime from "@/utils/formatDateTime";

import PicBoxMoreMenu from "./PicBoxMoreMenu";

export default function PicBoxCard({
  box,
  onClick,
  incoming = false,
  openMenuBoxId,
  onMenuToggle,
  onEditDestination,
  onBoxAction,
  onAddShipment,
  onAssignDriver,
  onManageIncoming,
  canEditDestination = true,
  canManageDriverAssignment = true,
  readOnly = false,
  showOrigin = false,
}) {
  const status = incoming
    ? {
        label:
          box.trip_state === "completed"
            ? "Selesai"
            : box.trip_state === "arrived"
              ? "Sudah Tiba"
              : "Dalam Perjalanan",
        icon: box.trip_state === "completed" || box.trip_state === "arrived" ? PackageCheck : Truck,
      }
    : (BOX_STATUS_CONFIG[box.status] ?? { label: box.status, icon: Box });

  const StatusIcon = status.icon;
  const displayBox = incoming ? box.box : box;
  const destination = incoming ? box.to_location : box.destination_location;
  const driver = incoming ? box.driver : box.driver_trip?.driver;
  const statusName = incoming ? box.trip_state : box.status;
  const isCompletedIncoming = incoming && box.trip_state === "completed";
  const isInTransit =
    readOnly ||
    incoming ||
    box.status === "picked_up" ||
    box.status === "arrived" ||
    box.status === "completed";
  const canAddShipment = !readOnly && !incoming && statusName === "open";
  const canAssignDriver = !incoming && statusName === "locked";
  const canCancelDriverAssignment = !incoming && statusName === "assigned";
  const menuBoxId = displayBox.id ?? displayBox.code;

  return (
    <div className="pic-box-card-stack">
      <article className="pic-box-card" aria-label={`Box ${displayBox.code}`}>
        <span className={`pic-box-card__ribbon pic-box-card__ribbon--${statusName}`}>
          <StatusIcon size={12} aria-hidden="true" />
          {status.label}
        </span>

        <div className="pic-box-card__content">
          <button
            type="button"
            className="pic-box-card__open-area"
            aria-label={`Lihat isi box ${displayBox.code}`}
            onClick={() => onClick?.(displayBox)}
          >
            <span className="pic-box-card__visual" aria-hidden="true">
              <Box size={30} />
            </span>

            <span className="pic-box-card__name">{displayBox.name || "Box belum diberi nama"}</span>
            <span className="pic-box-card__code">{displayBox.code}</span>
          </button>

          {destination ? (
            onEditDestination && !readOnly ? (
              <button
                type="button"
                className={`pic-box-card__destination pic-box-card__destination--${statusName}`}
                aria-label={`Ubah tujuan box ${displayBox.code}`}
                aria-haspopup="dialog"
                disabled={statusName !== "open" || !canEditDestination}
                title={
                  !canEditDestination
                    ? "Tujuan tidak digunakan pada metode pickup lokasi ini"
                    : statusName === "open"
                      ? "Ubah tujuan box"
                      : "Tujuan hanya dapat diubah saat box masih terbuka"
                }
                onClick={() => onEditDestination(displayBox)}
              >
                Tujuan:{" "}
                <span>
                  <AtSign size={12} aria-hidden="true" />
                  {destination.code ?? destination.name ?? "-"}
                </span>
                <EditIcon
                  className="pic-box-card__destination-edit-icon"
                  size={16}
                  aria-hidden="true"
                />
              </button>
            ) : (
              <span
                className={`pic-box-card__destination pic-box-card__destination--${statusName}`}
              >
                Tujuan:{" "}
                <span>
                  <AtSign size={12} aria-hidden="true" />
                  {destination.code ?? destination.name ?? "-"}
                </span>
              </span>
            )
          ) : (
            <span
              className="pic-box-card__destination pic-box-card__destination--placeholder"
              aria-hidden="true"
            >
              Tujuan: -
            </span>
          )}

          <span className="pic-box-card__shipment-count">
            Isi box <strong>{displayBox.shipment_count ?? 0}</strong> kiriman
          </span>
          {readOnly && (
            <div className="pic-box-card__history-meta">
              {showOrigin && <span>Asal: {displayBox.location?.name ?? "Tidak tersedia"}</span>}
              <span>
                Selesai:{" "}
                <time dateTime={displayBox.completed_at ?? undefined}>
                  {formatDateTime(displayBox.completed_at)}
                </time>
              </span>
            </div>
          )}
        </div>

        <div className="pic-box-card__actions">
          {!readOnly && incoming && !isCompletedIncoming && (
            <button
              type="button"
              className="pic-box-card__assign"
              disabled={box.trip_state !== "arrived"}
              title={
                box.trip_state === "arrived"
                  ? "Kelola shipment dalam box masuk"
                  : "Tunggu driver sampai di lokasi"
              }
              aria-haspopup={box.trip_state === "arrived" ? "dialog" : undefined}
              onClick={() => onManageIncoming?.()}
            >
              <PackageCheck size={14} aria-hidden="true" />
              Keluarkan Shipment
            </button>
          )}

          {!isInTransit && canManageDriverAssignment && (
            <button
              type="button"
              className={
                "pic-box-card__assign" +
                (canCancelDriverAssignment ? " pic-box-card__assign--cancel" : "")
              }
              disabled={!canAssignDriver && !canCancelDriverAssignment}
              title={
                canAssignDriver
                  ? "Tugaskan driver ke box"
                  : canCancelDriverAssignment
                    ? "Batalkan penugasan driver"
                    : "Kunci box sebelum menugaskan driver"
              }
              aria-haspopup={canAssignDriver || canCancelDriverAssignment ? "dialog" : undefined}
              onClick={() => {
                if (canAssignDriver) {
                  onAssignDriver?.(displayBox);
                } else if (canCancelDriverAssignment) {
                  onBoxAction?.("cancel_assignment", displayBox);
                }
              }}
            >
              {canCancelDriverAssignment ? (
                <UserX size={14} aria-hidden="true" />
              ) : (
                <UserPlus size={14} aria-hidden="true" />
              )}
              {canCancelDriverAssignment ? "Batalkan Penugasan" : "Tugaskan Driver"}
            </button>
          )}

          <div
            className={readOnly || isCompletedIncoming ? "pic-box-card__actions-single" : undefined}
          >
            <button
              type="button"
              className="pic-box-card__primary-action"
              onClick={() => (canAddShipment ? onAddShipment?.(displayBox) : onClick?.(displayBox))}
            >
              {canAddShipment ? (
                <PackagePlus size={14} aria-hidden="true" />
              ) : (
                <Box size={14} aria-hidden="true" />
              )}
              {canAddShipment ? "Tambah Kiriman" : incoming ? "Lihat Shipment" : "Lihat Isi Box"}
            </button>

            {!readOnly && !isCompletedIncoming && (
              <PicBoxMoreMenu
                box={displayBox}
                isOpen={openMenuBoxId === menuBoxId}
                canEditDestination={canEditDestination}
                onToggle={(nextShow) => onMenuToggle?.(menuBoxId, nextShow)}
                onViewContents={onClick}
                onAction={onBoxAction}
              />
            )}
          </div>
        </div>
      </article>

      {driver && (
        <div className="pic-box-card__driver" title={driver.name}>
          Driver: <strong>{driver.name}</strong>
        </div>
      )}
    </div>
  );
}
