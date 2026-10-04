import "./IncomingShipmentCard.css";

import { Eye, FileText, MapPin, Package } from "lucide-react";
import { Link } from "react-router-dom";

const STATUS_DETAILS = {
  pending: { label: "Menunggu diproses", variant: "waiting" },
  boxed: { label: "Sudah dikemas", variant: "waiting" },
  ready_for_pickup: { label: "Siap diambil", variant: "waiting" },
  on_the_way: { label: "Dalam perjalanan", variant: "transit" },
  in_transit: { label: "Dalam perjalanan", variant: "transit" },
  at_transit: { label: "Di lokasi transit", variant: "transit" },
  at_destination: { label: "Tiba di tujuan", variant: "arrived" },
  unboxed: { label: "Dikeluarkan dari box", variant: "arrived" },
  delivered: { label: "Sudah diterima", variant: "complete" },
  cancelled: { label: "Dibatalkan", variant: "cancelled" },
};

const CATEGORY_DETAILS = {
  document: { label: "Dokumen", icon: FileText },
  goods: { label: "Barang", icon: Package },
};

const createdAtFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

function getPersonName(person, fallbackName) {
  return person?.name ?? fallbackName ?? "Belum tersedia";
}

function getCategory(shipment) {
  return shipment.category ?? shipment.shipment_category;
}

function getItemName(item) {
  return item?.name ?? item?.item_name ?? "Detail item belum tersedia";
}

function getTotalQuantity(shipment) {
  if (typeof shipment.total_quantity === "number") {
    return shipment.total_quantity;
  }

  return (shipment.items ?? []).reduce((total, item) => total + (item.quantity ?? 0), 0);
}

function getStatusDetails(status) {
  return STATUS_DETAILS[status] ?? { label: "Status belum tersedia", variant: "neutral" };
}

function formatCreatedAt(createdAt) {
  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return "Waktu dibuat belum tersedia";
  }

  return `${createdAtFormatter.format(date)} WIB`;
}

export default function IncomingShipmentCard({ shipment }) {
  const items = shipment.items ?? [];
  const category = CATEGORY_DETAILS[getCategory(shipment)] ?? CATEGORY_DETAILS.goods;
  const CategoryIcon = category.icon;
  const status = getStatusDetails(shipment.status);
  const firstItem = items[0];
  const otherItemCount = Math.max(items.length - 1, 0);
  const totalQuantity = getTotalQuantity(shipment);
  const senderName = getPersonName(shipment.sender, shipment.sender_name);
  const detailUrl = `/preview/shipment-detail?code=${encodeURIComponent(shipment.code)}`;

  return (
    <article className="incoming-shipment-card">
      <header className="incoming-shipment-card__header">
        <span className="incoming-shipment-card__category-icon" aria-hidden="true">
          <CategoryIcon size={26} />
        </span>

        <div className="incoming-shipment-card__identity">
          <span>{category.label}</span>
          <h3>{shipment.code}</h3>
          <time dateTime={shipment.created_at}>
            {" "}
            Dibuat pada {formatCreatedAt(shipment.created_at)}
          </time>
        </div>
      </header>

      <div className="incoming-shipment-card__body">
        <div className="incoming-shipment-card__information">
          <div>
            <span>Dari</span>
            <strong>{senderName}</strong>
            <small>
              <MapPin />
              {shipment.origin_location.name}
            </small>
          </div>
        </div>

        <div className="incoming-shipment-card__items">
          <div>
            <span>Isi pengiriman</span>
            <strong>{getItemName(firstItem)}</strong>
            {otherItemCount > 0 && <small>+{otherItemCount} jenis lainnya</small>}
          </div>
          <div className="incoming-shipment-card__item-content">
            <span className="incoming-shipment-card__quantity">{totalQuantity} item</span>
            <button className="incoming-shipment-card__quantity">
              <Eye />
            </button>
          </div>
        </div>
      </div>

      <span
        className={`incoming-shipment-card__ribbon incoming-shipment-card__ribbon--${status.variant}`}
        aria-label={`Status pengiriman: ${status.label}`}
      >
        {status.label}
      </span>
      <footer className="incoming-shipment-card__footer">
        <span>Periksa isi kiriman sebelum mengonfirmasi penerimaan.</span>
        <Link to={detailUrl}>Lihat detail</Link>
      </footer>
    </article>
  );
}
