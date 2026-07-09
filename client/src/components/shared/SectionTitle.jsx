export default function SectionTitle({ icon: Icon, title, description, action }) {
  // Kita simpan bagian icon dan teks ke dalam variabel biar nggak nulis dua kali
  const content = (
    <>
      <div
        className="d-flex align-items-center justify-content-center flex-shrink-0"
        style={{
          width: 34,
          height: 34,
          borderRadius: 6,
          backgroundColor: "var(--airmail-pale)",
          color: "var(--airmail-ink)",
        }}
      >
        <Icon size={17} strokeWidth={2.1} />
      </div>

      <div>
        <h2 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>
          {title}
        </h2>

        {description && (
          <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}>
            {description}
          </p>
        )}
      </div>
    </>
  );

  // Kalau pas dipanggil ada prop 'action', kita pakai layout CODE 1
  if (action) {
    return (
      <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
        <div className="d-flex align-items-start gap-2">
          {content}
        </div>
        {action}
      </div>
    );
  }

  // Kalau nggak ada 'action' (kayak CODE 2), kita pakai layout aslinya biar styling nggak berubah
  return (
    <div className="d-flex align-items-start gap-2 mb-3">
      {content}
    </div>
  );
}