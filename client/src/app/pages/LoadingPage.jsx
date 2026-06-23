import { motion } from "framer-motion";
import { Mail } from "lucide-react";
// import "@/styles/airmail.css";

/**
 * LoadingPage — kerangka loading dengan motif "airmail / par avion".
 *
 * Metafora: paket/surat sedang dalam perjalanan diproses. Sebuah ikon
 * amplop bergerak sepanjang garis titik-titik rute (motif yang sama
 * dipakai di InfoLayout), sehingga loading state ini terasa seperti
 * bagian dari cerita pengiriman, bukan spinner generik.
 *
 * Props:
 * - message: teks status, default "Tunggu sebentar, sedang mengambil data..."
 */
export default function LoadingPage({ message = "Tunggu sebentar, sedang mengambil data..." }) {
  const dotCount = 6;

  return (
    <div className="min-vh-100 d-flex flex-column justify-content-center align-items-center bg-white px-3">
      <div
        className="position-relative d-flex align-items-center"
        style={{ width: "220px", height: "40px" }}
      >
        {/* Garis titik-titik rute */}
        <div className="d-flex align-items-center justify-content-between w-100" aria-hidden="true">
          {Array.from({ length: dotCount }).map((_, i) => (
            <span
              key={i}
              className="rounded-circle"
              style={{
                width: "5px",
                height: "5px",
                backgroundColor: "var(--airmail-mid)",
                opacity: 0.35,
              }}
            />
          ))}
        </div>

        {/* Amplop yang berjalan di atas rute */}
        <motion.div
          className="position-absolute d-flex align-items-center justify-content-center"
          style={{
            top: "50%",
            left: 0,
            width: "32px",
            height: "32px",
            marginTop: "-16px",
            borderRadius: "50%",
            backgroundColor: "var(--airmail-white)",
            border: "2px solid var(--airmail-ink)",
          }}
          animate={{
            left: ["0%", "calc(100% - 32px)", "0%"],
          }}
          transition={{
            duration: 2.4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <Mail size={16} strokeWidth={2.25} color="var(--airmail-ink)" />
        </motion.div>
      </div>

      <motion.p
        className="mt-4 body-font fw-medium text-center"
        style={{ color: "var(--airmail-ink)" }}
        animate={{ opacity: [0.45, 1, 0.45] }}
        transition={{
          duration: 1.6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        {message}
      </motion.p>
    </div>
  );
}
