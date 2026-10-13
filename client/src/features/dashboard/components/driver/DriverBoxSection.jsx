import DriverBoxCard from "./DriverBoxCard";

export default function DriverBoxSection({
  id,
  icon: Icon,
  title,
  description,
  boxes,
  emptyMessage,
  hasFilters = false,
  onViewShipments,
  onViewProof,
  onPickup,
  onComplete,
}) {
  return (
    <section className="driver-box-section" aria-labelledby={id}>
      <header className="driver-box-section__header">
        <div className="driver-box-section__heading">
          <span aria-hidden="true">
            <Icon size={20} />
          </span>
          <div>
            <h2 id={id}>{title}</h2>
            <p>{description}</p>
          </div>
        </div>
        <strong className="driver-box-section__count">{boxes.length} box</strong>
      </header>

      {boxes.length > 0 ? (
        <div className="driver-box-section__grid">
          {boxes.map((box) => (
            <DriverBoxCard
              key={box.id}
              box={box}
              onViewShipments={onViewShipments}
              onViewProof={onViewProof}
              onPickup={onPickup}
              onComplete={onComplete}
            />
          ))}
        </div>
      ) : (
        <div className="driver-box-section__empty" role="status">
          <Icon size={24} aria-hidden="true" />
          <strong>Belum ada box pada bagian ini</strong>
          <span>{hasFilters ? "Tidak ada box yang cocok dengan filter Anda." : emptyMessage}</span>
        </div>
      )}
    </section>
  );
}
