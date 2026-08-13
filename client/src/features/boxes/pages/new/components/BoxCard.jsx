import { Box, CheckCircle2, GripVertical, LockKeyhole, PackageCheck, PackagePlus, Truck } from "lucide-react";

import styles from "../PicManageBoxPage.module.css";

const STATUS_META = {
  open: { label: "Terbuka", icon: Box, className: styles.statusOpen },
  locked: { label: "Siap dijemput", icon: LockKeyhole, className: styles.statusLocked },
  picked_up: { label: "Dibawa driver", icon: Truck, className: styles.statusTransit },
  in_transit: { label: "Menuju lokasi", icon: Truck, className: styles.statusTransit },
  completed: { label: "Selesai", icon: CheckCircle2, className: styles.statusDone },
};

export default function BoxCard({
  box,
  onClick,
  draggable = false,
  onDragStart,
  compact = false,
  showAssignAction = false,
  onAssignDriver,
  showShipmentAction = false,
  onAddShipment,
}) {
  const status = STATUS_META[box.status] || STATUS_META.open;
  const StatusIcon = status.icon;

  return (
    <article
      className={`${styles.boxCard} ${compact ? styles.boxCardCompact : ""} ${draggable ? styles.draggable : ""} ${box.status === "completed" ? styles.boxCardCompleted : ""} ${box.status === "picked_up" ? styles.boxCardCarried : ""}`}
      draggable={draggable}
      onDragStart={(event) => onDragStart?.(event, box.id)}
      onClick={() => onClick?.(box)}
      onKeyDown={(event) => {
        if ((event.key === "Enter" || event.key === " ") && onClick) {
          event.preventDefault();
          onClick(box);
        }
      }}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? `Buka ringkasan ${box.code}` : undefined}
    >
      <div className={styles.boxCardTop}>
        {draggable && <GripVertical className={styles.dragHandle} size={18} aria-hidden="true" />}
        <span className={`${styles.statusBadge} ${status.className}`}>
          <StatusIcon size={13} />
          {status.label}
        </span>
      </div>

      <div className={styles.boxCardContent}>
        <div className={styles.boxIcon}>
          <Box size={compact ? 32 : 42} strokeWidth={1.75} />
        </div>
        <div className={styles.boxCode}>{box.code}</div>
        <h3 className={styles.boxName}>
          {box.name} <span>{box.dateCode}</span>
        </h3>
      </div>

      <div className={`${styles.shipmentCountLine} ${showAssignAction ? styles.shipmentCountWithAction : ""}`}>
        <div className={styles.boxShipmentSummary}>
          <span>
            <PackageCheck size={14} /> Isi box
          </span>
          <strong>{box.shipmentCount} shipment</strong>
        </div>
        {showAssignAction && (
          <div className={styles.cardQuickActions}>
            {showShipmentAction && (
              <button
                type="button"
                className={styles.cardAddShipment}
                onClick={(event) => {
                  event.stopPropagation();
                  onAddShipment?.(box);
                }}
              >
                <PackagePlus size={13} /> Tambah Shipment
              </button>
            )}
            <button
              type="button"
              className={styles.cardAssignDriver}
              onClick={(event) => {
                event.stopPropagation();
                onAssignDriver?.(box);
              }}
            >
              Tugaskan driver
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
