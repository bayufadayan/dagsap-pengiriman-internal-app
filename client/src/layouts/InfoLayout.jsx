import { Container } from "react-bootstrap";
import { MyButton } from "@/components/ui/MyButton";
import "@/styles/airmail.module.css";

/**
 * InfoLayout — kerangka untuk halaman status non-error (Coming Soon, Maintenance).
 *
 * Beda dengan ErrorLayout: bukan "paket gagal", tapi "paket masih dalam
 * proses". Cap pos lebih tegak (tidak miring tajam) dan disertai garis
 * titik-titik rute untuk kesan "sedang berjalan", bukan "berhenti".
 *
 * Props:
 * - title: judul utama, misal "Sedang Dalam Perjalanan"
 * - message: kalimat penjelasan singkat
 * - stampLabel: teks pendek di dalam cap pos, misal "DALAM PERJALANAN"
 * - showButton: tampilkan tombol kembali (default true)
 * - children: isi tambahan (opsional)
 */
export default function InfoLayout({ title, message, stampLabel, showButton = true, children }) {
  return (
    <main className="d-flex flex-column justify-content-center vh-100 px-3 bg-white">
      <Container style={{ maxWidth: "560px" }}>
        <div className="airmail-card p-4 p-md-5">
          <div className="airmail-stripe airmail-stripe--top position-absolute top-0 start-0" />

          <div className="d-flex flex-column align-items-center text-center mt-3">
            {stampLabel && (
              <div className="postmark mb-4" style={{ transform: "rotate(-3deg)" }}>
                <span className="postmark__label">{stampLabel}</span>
              </div>
            )}

            {/* Garis titik-titik rute — kesan paket sedang bergerak */}
            <div
              className="d-flex align-items-center justify-content-center mb-4"
              style={{ gap: "6px" }}
              aria-hidden="true"
            >
              {Array.from({ length: 7 }).map((_, i) => (
                <span
                  key={i}
                  className="rounded-circle"
                  style={{
                    width: "5px",
                    height: "5px",
                    backgroundColor: "var(--airmail-mid)",
                    opacity: 0.3 + (i / 7) * 0.7,
                  }}
                />
              ))}
            </div>

            <h1
              className="header-font fw-bold mb-2"
              style={{ color: "var(--airmail-ink)", fontSize: "1.85rem" }}
            >
              {title}
            </h1>
            <p className="body-font mb-3" style={{ color: "var(--airmail-ink)" }}>
              {message}
            </p>
            {children}

            {showButton && (
              <MyButton
                className="mt-4"
                href="/"
                style={{ backgroundColor: "var(--airmail-mid)", borderColor: "var(--airmail-mid)" }}
              >
                Kembali ke halaman utama
              </MyButton>
            )}
          </div>
        </div>
      </Container>
    </main>
  );
}
