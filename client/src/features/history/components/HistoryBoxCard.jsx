import "@/features/dashboard/components/pic/PicBoxCard.css";
import "./HistoryBoxCard.css";

import { Box, Camera, PackageCheck } from "lucide-react";

import { BOX_STATUS_CONFIG } from "@/lib/constants/mappingLabels";
import formatDateTime from "@/utils/formatDateTime";

export default function HistoryBoxCard({ box, entry, incoming, onOpen, onProof }) {
  const trip = entry?.trip;
  const driver = entry?.driver ?? box.driver_trip?.driver;
  return (
    <article
      className="pic-box-card history-box-card"
      aria-label={`Riwayat ${trip?.code ?? box.code}`}
    >
      <span className="pic-box-card__ribbon pic-box-card__ribbon--completed">
        <PackageCheck size={12} aria-hidden="true" />
        {trip ? "Trip selesai" : "Selesai"}
      </span>
      <div className="pic-box-card__content">
        <button
          type="button"
          className="pic-box-card__open-area"
          onClick={() => onOpen(box)}
          aria-label={`Lihat isi box ${box.code}`}
        >
          <span className="pic-box-card__visual" aria-hidden="true">
            <Box size={30} />
          </span>
          <span className="pic-box-card__name">{box.name || "Box belum diberi nama"}</span>
          <span className="pic-box-card__code">{box.code}</span>
        </button>
        <p className="history-box-card__route">
          {incoming || trip ? `Asal: ${box.location?.name ?? "Tidak tersedia"} · ` : ""}Tujuan:{" "}
          <strong>{box.destination_location?.name ?? "Tidak tersedia"}</strong>
        </p>
        <span className="pic-box-card__shipment-count">
          Isi box <strong>{box.shipment_count ?? 0}</strong> kiriman
        </span>
      </div>
      <dl className="history-box-card__details">
        {trip && (
          <>
            <div>
              <dt>Trip</dt>
              <dd>{trip.code}</dd>
            </div>
            <div>
              <dt>Peran Anda</dt>
              <dd>{trip.my_role === "kenek" ? "Sebagai Kenek" : "Sebagai Driver"}</dd>
            </div>
            <div>
              <dt>Status box</dt>
              <dd>{BOX_STATUS_CONFIG[box.status]?.label ?? box.status ?? "Tidak tersedia"}</dd>
            </div>
            <div>
              <dt>Berangkat</dt>
              <dd>{formatDateTime(trip.departed_at)}</dd>
            </div>
            <div>
              <dt>Tiba</dt>
              <dd>{formatDateTime(trip.arrived_at)}</dd>
            </div>
          </>
        )}
        <div>
          <dt>Selesai</dt>
          <dd>{formatDateTime(trip?.completed_at ?? box.completed_at)}</dd>
        </div>
        <div>
          <dt>Driver</dt>
          <dd>{driver?.name ?? "Tidak tersedia"}</dd>
        </div>
        {entry?.kenek && (
          <div>
            <dt>Kenek</dt>
            <dd>{entry.kenek.name}</dd>
          </div>
        )}
      </dl>
      <div className="pic-box-card__actions">
        <button type="button" onClick={() => onOpen(box)}>
          <Box size={15} aria-hidden="true" />
          Lihat Isi Box
        </button>
        {trip && (
          <button type="button" onClick={() => onProof(entry)}>
            <Camera size={15} aria-hidden="true" />
            Lihat Bukti Foto
          </button>
        )}
      </div>
    </article>
  );
}
