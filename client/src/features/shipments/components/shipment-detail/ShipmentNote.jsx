import "./ShipmentNote.css";

export default function ShipmentNote({ note = "" }) {
  const content = note?.trim() || "Tidak ada catatan.";

  return (
    <section
      id="shipment-note"
      className="shipment-note"
      aria-labelledby="shipment-note-title"
      tabIndex={-1}
    >
      <h2 id="shipment-note-title">Catatan pengiriman</h2>
      <p>{content}</p>
    </section>
  );
}
