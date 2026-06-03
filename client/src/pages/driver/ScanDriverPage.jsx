import { useState } from "react";
import { ArrowLeft, Keyboard, Box, CheckCircle2, ScanLine } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Alert, Form, Spinner } from "react-bootstrap";
import DriverMobileLayout from "@/layouts/DriverMobileLayout";
import FeatureInDevelopment from "@/components/FeatureInDevelopment";
import { validateDriverScanApi } from "@/api/driverService";

export default function ScanDriverPage() {
  const navigate = useNavigate();

  const [itemCode, setItemCode] = useState("");
  const [scanResult, setScanResult] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleValidateScan = async (e) => {
    e.preventDefault();

    if (!itemCode.trim()) {
      setError("Kode barang wajib diisi.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");
      setScanResult(null);

      const res = await validateDriverScanApi({
        item_code: itemCode.trim(),
        scan_type: "VALIDATE",
        notes: "Validasi scan dari halaman scan driver",
      });

      if (res.success) {
        setScanResult(res.data);
        setItemCode("");
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Gagal validasi scan barang.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DriverMobileLayout hideBottomNav>
      <div className="min-vh-100 bg-white">
        <div
          className="px-3 px-lg-4 py-3 py-lg-4 mx-auto d-flex flex-column min-vh-100"
          style={{ maxWidth: 1440 }}
        >
          <header className="d-flex align-items-center justify-content-between gap-3 pb-3">
            <button
              type="button"
              className="btn btn-light border rounded-4 d-flex align-items-center justify-content-center flex-shrink-0"
              onClick={() => navigate(-1)}
              style={{ width: 48, height: 48 }}
            >
              <ArrowLeft size={22} />
            </button>

            <div className="text-center flex-grow-1">
              <h1 className="h4 fw-bold mb-1">Scan Barang</h1>
              <p className="text-secondary mb-0 d-none d-sm-block">
                Validasi barang berdasarkan kode QR atau kode item.
              </p>
            </div>

            <div style={{ width: 64 }} />
          </header>

          <main className="flex-grow-1 d-flex flex-column">
            <div className="row g-3 g-xl-4 flex-grow-1">
              <div className="col-12 col-xl-8 col-xxl-9 d-flex flex-column">
                <section
                  className="position-relative rounded-4 overflow-hidden flex-grow-1 shadow-sm bg-light border d-flex align-items-center justify-content-center p-3"
                  style={{ minHeight: 420 }}
                >
                  <FeatureInDevelopment
                    title="Fitur dalam pengembangan"
                    description="Scan kamera real-time belum diaktifkan. Untuk sementara gunakan input kode manual di panel kanan."
                  />
                </section>
              </div>

              <aside className="col-12 col-xl-4 col-xxl-3 d-flex flex-column">
                <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm h-100 d-flex flex-column gap-3">
                  <div className="border rounded-4 p-3 d-flex align-items-center gap-3">
                    <div
                      className="rounded-4 bg-primary text-white d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{ width: 58, height: 58 }}
                    >
                      <Box size={30} />
                    </div>

                    <div className="flex-grow-1 overflow-hidden">
                      <div className="small text-secondary">Mode Scan</div>
                      <div className="fs-5 fw-bold text-primary text-truncate">Manual Input</div>
                      <div className="small text-secondary">Masukkan kode barang dari QR.</div>
                    </div>
                  </div>

                  {error && (
                    <Alert variant="danger" className="rounded-4 small mb-0">
                      {error}
                    </Alert>
                  )}

                  {scanResult && (
                    <Alert variant="success" className="rounded-4 small mb-0">
                      <div className="fw-bold mb-1">
                        <CheckCircle2 size={16} className="me-1" />
                        Barang valid
                      </div>
                      <div>Kode: {scanResult.item?.item_code || "-"}</div>
                      <div>Nama: {scanResult.item?.item_name || "-"}</div>
                    </Alert>
                  )}

                  <Form onSubmit={handleValidateScan} className="d-flex flex-column gap-3">
                    <Form.Group>
                      <Form.Label className="small fw-semibold text-secondary">
                        Kode Barang
                      </Form.Label>
                      <Form.Control
                        value={itemCode}
                        onChange={(e) => setItemCode(e.target.value)}
                        placeholder="Contoh: PACK-20260603-0001-01"
                        className="rounded-3"
                      />
                    </Form.Group>

                    <button
                      type="submit"
                      className="btn btn-primary w-100 rounded-3 py-3 fw-semibold"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <Spinner animation="border" size="sm" className="me-2" />
                          Memvalidasi...
                        </>
                      ) : (
                        <>
                          <ScanLine size={20} className="me-2" />
                          Validasi Scan
                        </>
                      )}
                    </button>
                  </Form>

                  <div className="bg-primary-subtle rounded-4 p-3 mt-auto">
                    <div className="fw-bold mb-1">
                      <Keyboard size={18} className="me-1" />
                      Instruksi
                    </div>
                    <div className="small text-secondary">
                      Masukkan kode item yang terbaca dari QR Code. Sistem akan mengecek apakah
                      barang tersebut termasuk tugas aktif driver.
                    </div>
                  </div>
                </section>
              </aside>
            </div>
          </main>
        </div>
      </div>
    </DriverMobileLayout>
  );
}