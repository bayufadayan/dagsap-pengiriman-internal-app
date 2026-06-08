import SummaryCard from "@/components/features/user/SummaryCard";

export default function Summary({ data }) {
  return (
    <section className="mb-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h5 fw-bold mb-0">Ringkasan Pengiriman</h2>
      </div>

      <div className="row row-cols-2 row-cols-md-4 g-2">
        {data.map((item) => (
          <div key={item.label} className="col">
            <SummaryCard item={item} />
          </div>
        ))}
      </div>
    </section>
  );
}
