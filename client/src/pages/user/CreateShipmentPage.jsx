import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Check, ChevronRight } from "lucide-react";
import { Alert } from "react-bootstrap";
import UserLayout from "@/layouts/UserLayout";

import StepInformation from "@/components/features/user/create-shipment/StepInformation";
import StepRoutes from "@/components/features/user/create-shipment/StepRoutes";
import StepItems from "@/components/features/user/create-shipment/StepItems";
import StepReview from "@/components/features/user/create-shipment/StepReview";

import useCreateShipmentStore from "@/stores/createShipmentStore";
import { shipmentFormSchema } from "@/validations/shipmentFormSchema";
import { createShipmentRequest } from "@/api/shipmentService";

const STEPS = [
  { id: 1, label: "Informasi", desc: "Data dasar pengiriman" },
  { id: 2, label: "Tujuan", desc: "Rute & lokasi penerima" },
  { id: 3, label: "Barang", desc: "Detail barang/dokumen" },
  { id: 4, label: "Review", desc: "Cek ulang & ajukan" },
];

export default function CreateShipmentPage() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Ambil semua data dari store (readonly buat validasi/submit)
  const storeData = useCreateShipmentStore();

  const nextStep = () => {
    setErrorMsg(null);
    setCurrentStep((prev) => Math.min(prev + 1, 4));
  };
  const prevStep = () => {
    setErrorMsg(null);
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      // 1. Zod Validation (akan lempar error otomatis kalau gagal)
      shipmentFormSchema.parse(storeData);

      // 2. Siapkan Payload Sesuai Format API
      const payloadData = {
        title: storeData.title,
        description: storeData.description,
        is_round_trip: storeData.is_round_trip,
        routes: storeData.routes.map((r) => ({
          recipient_user_id: r.recipient_user_id,
          office_location_id: r.office_location_id,
          notes: r.notes,
        })),
        items: storeData.items.map((i) => ({
          item_name: i.item_name,
          item_type: i.item_type,
          description: i.description,
        })),
      };

      // 3. Masukkan ke FormData (karena ada gambar)
      const finalFormData = new FormData();
      finalFormData.append("payload", JSON.stringify(payloadData));

      storeData.items.forEach((item) => {
        if (item.image_file) {
          finalFormData.append("image", item.image_file);
        }
      });

      // 4. Hit API
      await createShipmentRequest(finalFormData);

      // 5. Bersihkan form & Redirect
      storeData.resetForm();
      alert("Shipment berhasil dibuat!");
      navigate("/user/shipments", { replace: true });
    } catch (err) {
      // Tangkap Error Zod
      if (err.name === "ZodError") {
        setErrorMsg(err.errors[0].message);
        // Otomatis arahkan ke step yang bersangkutan berdasarkan path error (Opsional tapi keren)
        if (err.errors[0].path.includes("title")) setCurrentStep(1);
        if (err.errors[0].path.includes("routes")) setCurrentStep(2);
        if (err.errors[0].path.includes("items")) setCurrentStep(3);
      } else {
        // Error dari Backend API
        setErrorMsg(err?.response?.data?.message || "Terjadi kesalahan server saat menyimpan.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <UserLayout hideBottomNav>
      <div className="bg-light min-vh-100 pb-5">
        {/* Header Navigation */}
        <div className="bg-white border-bottom px-4 py-3 sticky-top z-3">
          <div className="container-fluid max-w-1200 d-flex align-items-center gap-3">
            <button
              className="btn btn-light rounded-circle p-2 border"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="h5 fw-bold mb-0">Buat Pengiriman Baru</h1>
              <span className="small text-secondary d-lg-none">Langkah {currentStep} dari 4</span>
            </div>
          </div>
        </div>

        <div className="container-fluid py-4" style={{ maxWidth: "1200px" }}>
          <div className="row g-4">
            {/* Sidebar Desktop Stepper (Kode sama seperti sebelumnya) */}
            <div className="col-12 col-lg-4 col-xl-3 d-none d-lg-block">
              <div
                className="card border-0 shadow-sm rounded-4 p-4 sticky-top"
                style={{ top: "6rem" }}
              >
                <h5 className="fw-bold mb-4">Navigasi</h5>
                <div className="d-flex flex-column gap-4">
                  {STEPS.map((step) => {
                    const isActive = currentStep === step.id;
                    const isDone = currentStep > step.id;
                    return (
                      <div
                        key={step.id}
                        className="d-flex align-items-start gap-3 position-relative"
                      >
                        {step.id < 4 && (
                          <div
                            className={`position-absolute ${isDone ? "bg-primary" : "bg-light"}`}
                            style={{
                              width: "2px",
                              top: "35px",
                              bottom: "-25px",
                              left: "19px",
                              zIndex: 1,
                            }}
                          />
                        )}
                        <div
                          className={`rounded-circle d-flex align-items-center justify-content-center fw-bold transition-all flex-shrink-0 ${isDone || isActive ? "bg-primary text-white shadow-sm" : "bg-light text-secondary border"}`}
                          style={{ width: 40, height: 40, zIndex: 2, position: "relative" }}
                        >
                          {isDone ? <Check size={20} /> : step.id}
                        </div>
                        <div className="pt-1">
                          <div className={`fw-bold ${isActive ? "text-primary" : "text-dark"}`}>
                            {step.label}
                          </div>
                          <div className="small text-secondary" style={{ fontSize: "13px" }}>
                            {step.desc}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Mobile Stepper (Kode sama seperti sebelumnya) */}
            <div className="col-12 d-lg-none">
              <div className="card border-0 shadow-sm rounded-4 px-3 py-2 d-flex flex-row align-items-center justify-content-between">
                {STEPS.map((step) => (
                  <div key={step.id} className="d-flex align-items-center flex-fill">
                    <div
                      className={`rounded-circle d-flex align-items-center justify-content-center fw-bold flex-shrink-0 ${currentStep >= step.id ? "bg-primary text-white" : "bg-light text-secondary"}`}
                      style={{ width: 28, height: 28, fontSize: 12 }}
                    >
                      {currentStep > step.id ? <Check size={14} /> : step.id}
                    </div>
                    {step.id < 4 && (
                      <div
                        className={`flex-fill mx-1 ${currentStep > step.id ? "bg-primary" : "bg-light"}`}
                        style={{ height: 2 }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* MAIN CONTENT AREA */}
            <div className="col-12 col-lg-8 col-xl-9">
              {errorMsg && (
                <Alert variant="danger" className="mb-4 rounded-4 shadow-sm fw-semibold border-0">
                  ⚠️ {errorMsg}
                </Alert>
              )}

              <div
                className="card border-0 shadow-sm rounded-4 overflow-hidden d-flex flex-column"
                style={{ minHeight: "65vh" }}
              >
                <main className="p-4 p-lg-5 flex-grow-1">
                  {currentStep === 1 && <StepInformation />}
                  {currentStep === 2 && <StepRoutes />}
                  {currentStep === 3 && <StepItems />}
                  {currentStep === 4 && <StepReview setStep={setCurrentStep} />}
                </main>

                <footer className="bg-white border-top p-4 d-flex justify-content-between align-items-center">
                  <button
                    className={`btn btn-light border px-4 py-2 rounded-3 fw-semibold ${currentStep === 1 ? "invisible" : ""}`}
                    onClick={prevStep}
                    disabled={isSubmitting}
                  >
                    <ArrowLeft size={18} className="me-2" /> Kembali
                  </button>

                  <button
                    className="btn btn-primary px-5 py-2 rounded-3 fw-bold d-flex align-items-center shadow-sm"
                    onClick={currentStep === 4 ? handleSubmit : nextStep}
                    disabled={isSubmitting}
                  >
                    {isSubmitting
                      ? "Memproses..."
                      : currentStep === 4
                        ? "Ajukan Pengiriman"
                        : "Lanjutkan"}
                    {!isSubmitting && currentStep !== 4 && (
                      <ChevronRight size={18} className="ms-2" />
                    )}
                  </button>
                </footer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </UserLayout>
  );
}
