import {
  Box,
  CheckCircle2,
  Download,
  Ellipsis,
  GripVertical,
  LockKeyhole,
  ListChecks,
  MapPin,
  PackageCheck,
  PackagePlus,
  PencilLine,
  Printer,
  QrCode,
  Trash2,
  Truck,
  Unlock,
} from "lucide-react";
import { useEffect, useState } from "react";

import styles from "../PicManageBoxPage.module.css";

const STATUS_META = {
  open: { label: "Terbuka", icon: Box, className: styles.statusOpen },
  locked: { label: "Siap dijemput", icon: LockKeyhole, className: styles.statusLocked },
  picked_up: { label: "Dibawa driver", icon: Truck, className: styles.statusTransit },
  in_transit: { label: "Menuju lokasi", icon: Truck, className: styles.statusTransit },
  arrived: { label: "Sampai Lokasi", icon: MapPin, className: styles.statusArrived },
  completed: { label: "Selesai", icon: CheckCircle2, className: styles.statusDone },
};

function BoxActionMenu({ box, onAction, showDestinationAction = false }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;

    const closeMenu = () => setOpen(false);
    window.addEventListener("click", closeMenu);
    return () => window.removeEventListener("click", closeMenu);
  }, [open]);

  const actions = [
    { key: "rename", label: "Ubah Nama Box", icon: PencilLine },
    ...(showDestinationAction
      ? [
          {
            key: "destination",
            label: "Ubah Tujuan Box",
            icon: MapPin,
            disabled: !["open", "locked"].includes(box.status) || Boolean(box.driverTripId),
          },
        ]
      : []),
    { key: "qr", label: "Lihat QR Code", icon: QrCode },
    { key: "downloadQr", label: "Download QR Code", icon: Download },
    { key: "printQr", label: "Print QR Code", icon: Printer },
    {
      key: "empty",
      label: "Kosongkan Box",
      icon: PackageCheck,
      disabled: box.status !== "open",
    },
    {
      key: "toggleLock",
      label: box.status === "locked" ? "Buka Box" : "Kunci Box",
      icon: box.status === "locked" ? Unlock : LockKeyhole,
      disabled: !["open", "locked"].includes(box.status) || Boolean(box.driverTripId),
    },
    {
      key: "delete",
      label: "Hapus Box",
      icon: Trash2,
      danger: true,
      disabled: box.shipmentCount > 0,
    },
  ];

  return (
    <div className={styles.boxMore}>
      <button
        type="button"
        className={styles.boxMoreButton}
        title="Aksi box lainnya"
        aria-label={`Aksi lainnya untuk ${box.code}`}
        aria-expanded={open}
        onClick={(event) => {
          event.stopPropagation();
          setOpen((current) => !current);
        }}
      >
        <Ellipsis size={17} />
      </button>

      {open && (
        <div className={styles.boxActionMenu}>
          {actions.map((action) => {
            const ActionIcon = action.icon;
            return (
              <button
                key={action.key}
                type="button"
                disabled={action.disabled}
                className={action.danger ? styles.boxActionDanger : ""}
                onClick={(event) => {
                  event.stopPropagation();
                  setOpen(false);
                  onAction?.(action.key, box);
                }}
              >
                <ActionIcon size={15} />
                {action.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function BoxCard({
  box,
  onClick,
  draggable = false,
  onDragStart,
  compact = false,
  availableAside = false,
  showDragHandle = false,
  showAssignAction = false,
  onAssignDriver,
  onAssignBlocked,
  onCancelAssignment,
  showShipmentAction = false,
  onAddShipment,
  showViewShipmentAction = false,
  onViewShipments,
  showIncomingActions = false,
  onUnloadShipments,
  showDriverPickupActions = false,
  onPickup,
  isPickupLoading = false,
  highlighted = false,
  newlyCreated = false,
  showMoreMenu = false,
  showDestinationAction = false,
  onBoxAction,
  primaryAction,
  additionalActions = [],
  stackQuickActions = false,
}) {
  const status = STATUS_META[box.status] || STATUS_META.open;
  const StatusIcon = status.icon;
  const boxName = box.name?.trim();
  const availableBoxName = boxName || "Box belum diberi nama";
  const hasDriverAssignment = Boolean(box.driverTripId);
  const showDriverPlate = Boolean(
    hasDriverAssignment && box.driverId && box.driverName && box.driverName !== "Driver belum tersedia",
  );
  const assignmentBlockedMessage =
    !hasDriverAssignment && box.status !== "locked" ? "Kunci box terlebih dahulu sebelum menugaskan driver." : "";

  return (
    <div className={`${styles.boxCardFrame} ${showDriverPlate ? styles.boxCardFrameAssigned : ""}`}>
      <article
        className={`${styles.boxCard} ${(showAssignAction && showShipmentAction) || showIncomingActions || showDriverPickupActions || primaryAction || additionalActions.length ? styles.boxCardOperational : ""} ${showDriverPickupActions ? styles.boxCardDriverPickup : ""} ${highlighted ? styles.boxCardIncomingArrived : ""} ${newlyCreated ? styles.boxCardNewlyCreated : ""} ${compact ? styles.boxCardCompact : ""} ${availableAside ? styles.boxCardAvailableAside : ""} ${availableAside && box.status === "open" ? styles.boxCardAvailableOpen : ""} ${draggable ? styles.draggable : ""} ${box.status === "locked" ? styles.boxCardLocked : ""} ${box.status === "completed" ? styles.boxCardCompleted : ""} ${box.status === "picked_up" ? styles.boxCardCarried : ""}`}
        draggable={draggable}
        onDragStart={(event) => onDragStart?.(event, box.id)}
        onClick={() => onClick?.(box)}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if ((event.key === "Enter" || event.key === " ") && onClick) {
            event.preventDefault();
            onClick(box);
          }
        }}
        role={onClick ? "button" : undefined}
        tabIndex={onClick ? 0 : undefined}
        aria-label={onClick ? `Lihat shipment dalam ${box.code}` : undefined}
      >
        {!availableAside && (
          <div className={styles.boxCardTop}>
            {box.status === "locked" && (
              <span className={styles.boxLockIndicator} title="Box terkunci" aria-label="Box terkunci">
                <LockKeyhole size={15} />
              </span>
            )}
            {draggable && <GripVertical className={styles.dragHandle} size={18} aria-hidden="true" />}
            <span className={`${styles.statusBadge} ${status.className}`}>
              <StatusIcon size={13} />
              {status.label}
            </span>
          </div>
        )}

        {availableAside && showDragHandle && (
          <GripVertical
            className={`${styles.availableDragHandle} ${draggable ? "" : styles.availableDragHandleDisabled}`}
            size={18}
            title={draggable ? "Tarik box ke driver" : "Kunci box agar dapat ditugaskan"}
            aria-hidden="true"
          />
        )}

        <div className={styles.boxCardContent}>
          <div className={styles.boxIcon}>
            <Box size={compact ? 32 : 42} strokeWidth={1.75} />
          </div>
          <div className={styles.boxCode}>{box.code}</div>
          <h3 className={`${styles.boxName} ${boxName ? "" : styles.boxNameUnnamed}`}>
            {availableAside ? (
              <>
                <span className={styles.availableBoxNameText}>{availableBoxName}</span>
                <span>{box.dateCode}</span>
              </>
            ) : (
              <>
                {boxName || "Box belum diberi nama"} <span>{box.dateCode}</span>
              </>
            )}
          </h3>
          {box.destinationCode && (
            <span className={styles.boxDestinationBadge} title={`Tujuan box: ${box.destination}`}>
              <MapPin size={11} /> Tujuan: {box.destinationCode}
            </span>
          )}
          {!availableAside && (
            <div className={styles.boxContentMeta}>
              <span>Isi box</span>
              <strong>{box.shipmentCount}</strong>
              <span>shipment</span>
            </div>
          )}
        </div>

        {availableAside && (
          <span className={styles.availableShipmentCount} title={`${box.shipmentCount} shipment`}>
            {box.shipmentCount}
          </span>
        )}

        {(showAssignAction ||
          showShipmentAction ||
          showViewShipmentAction ||
          showIncomingActions ||
          showDriverPickupActions ||
          showMoreMenu ||
          primaryAction ||
          additionalActions.length > 0) && (
          <div className={styles.shipmentCountLine}>
            <div className={styles.cardQuickActions}>
              {primaryAction && (() => {
                const PrimaryActionIcon = primaryAction.icon;

                return (
                  <button
                    type="button"
                    className={styles.cardAssignDriver}
                    disabled={primaryAction.disabled || primaryAction.loading}
                    onClick={(event) => {
                      event.stopPropagation();
                      primaryAction.onClick?.(box);
                    }}
                  >
                    {PrimaryActionIcon && <PrimaryActionIcon size={13} className={primaryAction.loading ? "spin" : ""} />}
                    {primaryAction.loading ? primaryAction.loadingLabel || "Memproses..." : primaryAction.label}
                  </button>
                );
              })()}
              {showDriverPickupActions && (
                <button
                  type="button"
                  className={styles.cardAssignDriver}
                  disabled={isPickupLoading}
                  onClick={(event) => {
                    event.stopPropagation();
                    onPickup?.(box);
                  }}
                >
                  <PackageCheck size={13} />
                  {isPickupLoading ? "Memproses..." : "Pickup Sekarang"}
                </button>
              )}
              {showIncomingActions && (
                <button
                  type="button"
                  className={styles.cardUnloadShipment}
                  disabled={box.status !== "arrived"}
                  onClick={(event) => {
                    event.stopPropagation();
                    onUnloadShipments?.(box);
                  }}
                >
                  <PackageCheck size={13} /> Keluarkan Shipment
                </button>
              )}
              {showAssignAction && (
                <button
                  type="button"
                  className={`${styles.cardAssignDriver} ${hasDriverAssignment ? styles.cardCancelAssignment : ""} ${assignmentBlockedMessage ? styles.cardAssignDriverDisabled : ""}`}
                  aria-disabled={Boolean(assignmentBlockedMessage)}
                  title={assignmentBlockedMessage || undefined}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (assignmentBlockedMessage) {
                      onAssignBlocked?.(assignmentBlockedMessage);
                      return;
                    }
                    if (hasDriverAssignment) {
                      onCancelAssignment?.(box);
                      return;
                    }
                    onAssignDriver?.(box);
                  }}
                >
                  {hasDriverAssignment ? "Batalkan penugasan" : "Tugaskan driver"}
                </button>
              )}
              {(showShipmentAction ||
                showViewShipmentAction ||
                showIncomingActions ||
                showDriverPickupActions ||
                showMoreMenu ||
                additionalActions.length > 0) && (
                <div
                  className={`${styles.cardQuickActionRow} ${stackQuickActions ? styles.cardQuickActionRowStacked : ""}`}
                >
                  {showDriverPickupActions && (
                    <button
                      type="button"
                      className={styles.cardAddShipment}
                      onClick={(event) => {
                        event.stopPropagation();
                        onViewShipments?.(box);
                      }}
                    >
                      <ListChecks size={13} /> Lihat Shipment
                    </button>
                  )}
                  {showShipmentAction && (
                    <button
                      type="button"
                      className={styles.cardAddShipment}
                      onClick={(event) => {
                        event.stopPropagation();
                        if (box.status === "locked") {
                          onViewShipments?.(box);
                          return;
                        }
                        onAddShipment?.(box);
                      }}
                    >
                      {box.status === "locked" ? (
                        <>
                          <ListChecks size={13} /> Lihat Shipment
                        </>
                      ) : (
                        <>
                          <PackagePlus size={13} /> Tambah Shipment
                        </>
                      )}
                    </button>
                  )}
                  {showViewShipmentAction && (
                    <button
                      type="button"
                      className={styles.cardAddShipment}
                      onClick={(event) => {
                        event.stopPropagation();
                        onViewShipments?.(box);
                      }}
                    >
                      <ListChecks size={13} /> Lihat Shipment
                    </button>
                  )}
                  {showIncomingActions && (
                    <button
                      type="button"
                      className={styles.cardAddShipment}
                      onClick={(event) => {
                        event.stopPropagation();
                        onViewShipments?.(box);
                      }}
                    >
                      <ListChecks size={13} /> Lihat Shipment
                    </button>
                  )}
                  {showMoreMenu && (
                    <BoxActionMenu box={box} onAction={onBoxAction} showDestinationAction={showDestinationAction} />
                  )}
                  {additionalActions.map((action) => {
                    const ActionIcon = action.icon;

                    return (
                      <button
                        key={action.key || action.label}
                        type="button"
                        className={`${styles.cardAddShipment} ${action.danger ? styles.cardActionDanger : ""}`}
                        disabled={action.disabled}
                        onClick={(event) => {
                          event.stopPropagation();
                          action.onClick?.(box);
                        }}
                      >
                        {ActionIcon && <ActionIcon size={13} className={action.loading ? "spin" : ""} />}
                        {action.loading ? action.loadingLabel || "Memuat..." : action.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </article>
      {showDriverPlate && (
        <div
          className={styles.boxAssignedDriverPlate}
          data-status={box.status}
          title={`Driver${box.driverLocationCode ? ` ${box.driverLocationCode}` : ""}: ${box.driverName}`}
        >
          <span className={styles.boxAssignedDriverLabel}>
            Driver{box.driverLocationCode ? ` ${box.driverLocationCode}` : ""}:
          </span>
          <strong>{box.driverName}</strong>
        </div>
      )}
    </div>
  );
}
