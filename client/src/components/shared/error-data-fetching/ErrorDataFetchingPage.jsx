import { motion } from "framer-motion";
import { AlertCircle } from "lucide-react";

export default function ErrorDataFetchingPage({ reset }) {
  return (
    <div className="min-vh-100 d-flex flex-column justify-content-center align-items-center text-center p-4">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
      >
        <AlertCircle size={72} className="text-danger mb-3" />
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <h4 className="fw-bold text-dark">Gagal Memuat Data</h4>
        <p className="text-secondary mb-4" style={{ maxWidth: "400px" }}>
          Terjadi kesalahan sistem saat mencoba mengambil informasi dari server. Silakan muat ulang
          halaman ini untuk mencoba kembali.
        </p>

        <motion.button
          onClick={reset}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="btn btn-danger px-4 py-2 rounded-pill fw-medium shadow-sm"
        >
          Muat Ulang
        </motion.button>
      </motion.div>
    </div>
  );
}
