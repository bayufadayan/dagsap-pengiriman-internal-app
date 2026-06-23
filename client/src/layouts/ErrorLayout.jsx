import { Container } from "react-bootstrap";
import { MyButton } from "@/components/ui/MyButton";
// import "@/styles/airmail.css";

/**
 * ErrorLayout — kerangka untuk halaman status gagal (404 / 403 / 500).
 *
 * Metafora: paket yang gagal diteruskan. `code` ditampilkan besar seperti
 * kop nomor dokumen, dan `stampLabel` adalah cap pos yang menjelaskan
 * alasan kegagalan dalam bahasa pengiriman, bukan bahasa teknis.
 *
 * Props:
 * - code: string angka/kode error, misal "404"
 * - message: judul singkat, ditampilkan di samping kode
 * - stampLabel: teks pendek di dalam cap pos, misal "ALAMAT TIDAK DITEMUKAN"
 * - children: isi tambahan (paragraf penjelasan, dsb)
 */
export default function ErrorLayout({ code, message, stampLabel, children }) {
  return (
    <main className="d-flex flex-column justify-content-center vh-100 px-3 bg-white">
      <Container style={{ maxWidth: "560px" }}>
        <div className="airmail-card p-4 p-md-5">
          <div className="airmail-stripe airmail-stripe--top position-absolute top-0 start-0" />

          <div className="d-flex flex-column flex-md-row align-items-center align-items-md-start gap-4 mt-3">
            {stampLabel && (
              <div className="postmark flex-shrink-0">
                <span className="postmark__label">{stampLabel}</span>
                <span className="postmark__code">{code}</span>
              </div>
            )}

            <div className="text-center text-md-start flex-grow-1">
              <h1
                className="header-font fw-bold mb-2"
                style={{ color: "var(--airmail-ink)", fontSize: "3.5rem", lineHeight: 1 }}
              >
                {code}
              </h1>
              <p className="body-font fw-medium mb-3" style={{ color: "var(--airmail-ink)" }}>
                {message}
              </p>
              {children}

              <MyButton
                className="mt-4"
                href="/"
                style={{ backgroundColor: "var(--airmail-mid)", borderColor: "var(--airmail-mid)" }}
              >
                Kembali ke halaman utama
              </MyButton>
            </div>
          </div>
        </div>
      </Container>
    </main>
  );
}
