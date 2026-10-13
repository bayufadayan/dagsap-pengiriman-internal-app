import "./CourierActiveDeliverySection.css";

import { Camera, MapPin, PackageCheck, UserRound } from "lucide-react";

import DashboardSection from "@/features/dashboard/components/DashboardSection";

export default function CourierActiveDeliverySection({ groups }) {
  return (
    <DashboardSection
      id="courier-active-delivery-title"
      icon={PackageCheck}
      title="Sedang Diantar"
      action={
        <span className="courier-dashboard__section-count">
          {groups.reduce((total, group) => total + group.shipments.length, 0)} shipment
        </span>
      }
    >
      {groups.length > 0 ? (
        <div className="courier-active-list">
          {groups.map((group) => (
            <article className="courier-active-row" key={group.key}>
              <div className="courier-active-row__recipient">
                <span aria-hidden="true">
                  <UserRound size={20} />
                </span>
                <div>
                  <h3>{group.recipient?.name ?? "Penerima tanpa akun"}</h3>
                  <p>
                    <MapPin size={13} aria-hidden="true" />
                    {group.destinationLocation?.name ?? "-"}
                  </p>
                </div>
              </div>

              <div className="courier-active-row__shipments">
                {group.shipments.map((shipment) => (
                  <span key={shipment.id}>{shipment.code}</span>
                ))}
              </div>

              <button type="button" disabled title="Bukti pengantaran tersedia pada tahap berikutnya">
                <Camera size={16} aria-hidden="true" />
                Catat bukti penerima
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="courier-dashboard__empty" role="status">
          <PackageCheck size={25} aria-hidden="true" />
          <strong>Belum ada shipment yang sedang diantar</strong>
          <span>Pilih shipment dari permintaan masuk untuk memulai pengantaran.</span>
        </div>
      )}
    </DashboardSection>
  );
}
