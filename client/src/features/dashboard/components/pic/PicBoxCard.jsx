import "./PicBoxCard.css";

import {
  ArrowRight,
  Box,
  LockKeyhole,
  MapPin,
  PackageCheck,
  Truck,
  Unlock,
  UserRound,
} from "lucide-react";

const STATUS_CONFIG = {
  open: {
    label: "Terbuka",
    icon: Unlock,
  },
  locked: {
    label: "Siap Dijemput",
    icon: LockKeyhole,
  },
  assigned: {
    label: "Driver Ditugaskan",
    icon: UserRound,
  },
  picked_up: {
    label: "Dalam Perjalanan",
    icon: Truck,
  },
  completed: {
    label: "Selesai",
    icon: PackageCheck,
  },
};

export default function PicBoxCard({ box, onClick, incoming = false }) {
  const status = incoming
    ? {
        label: box.trip_state === "arrived" ? "Sudah Tiba" : "Dalam Perjalanan",
        icon: box.trip_state === "arrived" ? PackageCheck : Truck,
      }
    : (STATUS_CONFIG[box.status] ?? {
        label: box.status,
        icon: Box,
      });

  const StatusIcon = status.icon;
  const displayBox = incoming ? box.box : box;
  const destination = incoming ? box.to_location : box.destination_location;
  const origin = incoming ? box.from_location : null;

  return (
    <button type="button" className="pic-box-card" onClick={() => onClick?.(displayBox)}>
      <div className="pic-box-card__top">
        <div>
          <span className="pic-box-card__code">{displayBox.code}</span>

          <h3>{displayBox.name || "Box belum diberi nama"}</h3>
        </div>

        <span
          className={`pic-box-card__status pic-box-card__status--${
            incoming ? box.trip_state : box.status
          }`}
        >
          <StatusIcon size={13} aria-hidden="true" />
          {status.label}
        </span>
      </div>

      <div className="pic-box-card__route">
        <MapPin size={15} aria-hidden="true" />

        {incoming ? (
          <>
            <span>{origin?.name ?? "-"}</span>
            <ArrowRight size={14} aria-hidden="true" />
            <strong>{destination?.name ?? "-"}</strong>
          </>
        ) : (
          <>
            <span>Tujuan</span>
            <strong>{destination?.name ?? "Belum ditentukan"}</strong>
          </>
        )}
      </div>

      <div className="pic-box-card__footer">
        <span>
          <Box size={15} aria-hidden="true" />
          {displayBox.shipment_count ?? 0} shipment
        </span>

        {!incoming && box.driver_trip?.driver && (
          <span>
            <UserRound size={15} aria-hidden="true" />
            {box.driver_trip.driver.name}
          </span>
        )}

        {incoming && box.driver && (
          <span>
            <UserRound size={15} aria-hidden="true" />
            {box.driver.name}
          </span>
        )}
      </div>
    </button>
  );
}
