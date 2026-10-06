import "./PicBoxCard.css";

import {
  AtSign,
  Box,
  MoreHorizontal,
  PackageCheck,
  PackagePlus,
  Truck,
  UserRound,
} from "lucide-react";

import { BOX_STATUS_CONFIG } from "@/lib/constants/mappingLabels";

export default function PicBoxCard({ box, onClick, incoming = false }) {
  const status = incoming
    ? {
        label: box.trip_state === "arrived" ? "Sudah Tiba" : "Dalam Perjalanan",
        icon: box.trip_state === "arrived" ? PackageCheck : Truck,
      }
    : (BOX_STATUS_CONFIG[box.status] ?? { label: box.status, icon: Box });

  const StatusIcon = status.icon;
  const displayBox = incoming ? box.box : box;
  const destination = incoming ? box.to_location : box.destination_location;
  const driver = incoming ? box.driver : box.driver_trip?.driver;
  const statusName = incoming ? box.trip_state : box.status;
  const isInTransit = incoming || box.status === "picked_up" || box.status === "completed";

  return (
    <article className="pic-box-card" aria-label={`Box ${displayBox.code}`}>
      <span className={`pic-box-card__ribbon pic-box-card__ribbon--${statusName}`}>
        <StatusIcon size={12} aria-hidden="true" />
        {status.label}
      </span>

      <div className="pic-box-card__content">
        <span className="pic-box-card__visual" aria-hidden="true">
          <Box size={30} />
        </span>

        <h3>{displayBox.name || "Box belum diberi nama"}</h3>
        <span className="pic-box-card__code">{displayBox.code}</span>

        <span className={`pic-box-card__destination pic-box-card__destination--${statusName}`}>
          Tujuan:{" "}
          <span>
            <AtSign size={12} aria-hidden="true"  />
            {destination?.code ?? destination?.name ?? "-"}
          </span>
        </span>

        <p>
          Isi box <strong>{displayBox.shipment_count ?? 0}</strong> shipment
        </p>
      </div>

      <div className="pic-box-card__actions">
        {!isInTransit && (
          <button type="button" className="pic-box-card__assign" disabled>
            {driver ? `Driver: ${driver.name}` : "Tugaskan Driver"}
          </button>
        )}

        <div>
          <button
            type="button"
            className="pic-box-card__primary-action"
            onClick={() => onClick?.(displayBox)}
          >
            {isInTransit ? (
              <Box size={14} aria-hidden="true" />
            ) : (
              <PackagePlus size={14} aria-hidden="true" />
            )}
            {isInTransit ? "Lihat Isi Box" : "Tambah Kiriman"}
          </button>

          <button
            type="button"
            className="pic-box-card__more"
            aria-label={`Lihat detail box ${displayBox.code}`}
            onClick={() => onClick?.(displayBox)}
          >
            <MoreHorizontal size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      {driver && isInTransit && (
        <div className="pic-box-card__driver" title={driver.name}>
          <UserRound size={14} aria-hidden="true" />
          Driver: <strong>{driver.name}</strong>
        </div>
      )}
    </article>
  );
}
