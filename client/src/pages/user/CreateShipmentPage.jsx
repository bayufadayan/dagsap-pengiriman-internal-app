import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert } from "react-bootstrap";
import { ArrowLeft, Check, ChevronRight, Loader2 } from "lucide-react";

import UserLayout from "@/layouts/UserLayout";

import StepInformation from "@/components/features/user/create-shipment/StepInformation";
import StepRoutes from "@/components/features/user/create-shipment/StepRoutes";
import StepItems from "@/components/features/user/create-shipment/StepItems";
import StepReview from "@/components/features/user/create-shipment/StepReview";

import useCreateShipmentStore from "@/stores/createShipmentStore";
import { useCreateShipmentMutation } from "@/hooks/mutations/useShipmentMutations";
import {
  getFirstZodErrorMessage,
  getShipmentFormErrorStep,
  shipmentFormSchema,
} from "@/lib/validations/shipmentFormSchema";
import { getApiErrorMessage } from "@/lib/utils/apiError";

const STEPS = [
  { id: 1, label: "Informasi", desc: "Data dasar pengiriman" },
  { id: 2, label: "Tujuan", desc: "Rute & lokasi penerima" },
  { id: 3, label: "Barang", desc: "Detail barang/dokumen" },
  { id: 4, label: "Review", desc: "Cek ulang & ajukan" },
];

function buildShipmentFormData(storeData) {
  const payload = {
    title: storeData.title.trim(),
    description: storeData.description?.trim() || "",
    is_round_trip: storeData.is_round_trip,
    routes: storeData.routes.map((route) => ({
      recipient_user_id: route.recipient_user_id,
      office_location_id: route.office_location_id,
      notes: route.notes?.trim() || "",
    })),
    items: storeData.items.map((item) => ({
      item_name: item.item_name.trim(),
      item_type: item.item_type,
      description: item.description?.trim() || "",
    })),
  };

  const formData = new FormData();

  formData.append("payload", JSON.stringify(payload));

  storeData.items.forEach((item) => {
    if (item.image_file) {
      formData.append("image", item.image_file);
    }
  });

  return formData;
}

export default function CreateShipmentPage() {
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState(null);

  const storeData = useCreateShipmentStore();

  const createShipmentMutation = useCreateShipmentMutation({
    onSuccess: () => {
      storeData.resetForm();
      navigate("/user/shipments", { replace: true });
    },
  });

  function nextStep() {
    setErrorMsg(null);
    setCurrentStep((prev) => Math.min(prev + 1, 4));
  }

  function prevStep() {
    setErrorMsg(null);
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  }

  async function handleSubmit() {
    setErrorMsg(null);

    const validation = shipmentFormSchema.safeParse(storeData);

    if (!validation.success) {
      setErrorMsg(getFirstZodErrorMessage(validation.error));
      setCurrentStep(getShipmentFormErrorStep(validation.error));
      return;
    }

    try {
      const formData = buildShipmentFormData(storeData);

      await createShipmentMutation.mutateAsync(formData);
    } catch (error) {
      setErrorMsg(getApiErrorMessage(error, "Terjadi kesalahan saat membuat pengiriman."));
    }
  }

  const isSubmitting = createShipmentMutation.isPending;

  return (
    <UserLayout hideBottomNav>
      <div className="bg-light min-vh-100 pb-5">
        <div className="bg-white border-bottom px-4 py-3 sticky-top z-3">
          <div className="container-fluid max-w-1200 d-flex align-items-center gap-3">
            <button
              type="button"
              className="btn btn-light rounded-circle p-2 border"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={18} />
            </button>

            <div>
              <h1 className="fs-5 fw-bold mb-0">Buat Pengiriman Baru</h1>
              <span className="small text-secondary d-md-none">Langkah {currentStep} dari 4</span>
            </div>
          </div>
        </div>

        <div className="container-fluid py-4" style={{ maxWidth: "1100px" }}>
          <div className="row g-4">
            <div className="col-12 col-lg-4 col-xl-3 d-none d-lg-block">
              <div
                className="card border-0 shadow-sm rounded-4 p-4 sticky-top"
                style={{ top: "6rem" }}
              >
                <h2 className="fs-6 fw-bold mb-4">Navigasi</h2>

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
                          className={`rounded-circle d-flex align-items-center justify-content-center fw-bold transition-all flex-shrink-0 ${
                            isDone || isActive
                              ? "bg-primary text-white shadow-sm"
                              : "bg-light text-secondary border"
                          }`}
                          style={{
                            width: 40,
                            height: 40,
                            zIndex: 2,
                            position: "relative",
                            fontSize: "0.9rem",
                          }}
                        >
                          {isDone ? <Check size={18} /> : step.id}
                        </div>

                        <div className="pt-1">
                          <div
                            className={`fw-bold small ${isActive ? "text-primary" : "text-dark"}`}
                          >
                            {step.label}
                          </div>
                          <div className="text-secondary" style={{ fontSize: "0.8rem" }}>
                            {step.desc}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="col-12 d-lg-none">
              <div className="card border-0 shadow-sm rounded-4 px-3 py-2 d-flex flex-row align-items-center justify-content-between">
                {STEPS.map((step) => (
                  <div key={step.id} className="d-flex align-items-center flex-fill">
                    <div
                      className={`rounded-circle d-flex align-items-center justify-content-center fw-bold flex-shrink-0 ${
                        currentStep >= step.id ? "bg-primary text-white" : "bg-light text-secondary"
                      }`}
                      style={{ width: 28, height: 28, fontSize: 11 }}
                    >
                      {currentStep > step.id ? <Check size={14} /> : step.id}
                    </div>

                    {step.id < 4 && (
                      <div
                        className={`flex-fill mx-1 ${
                          currentStep > step.id ? "bg-primary" : "bg-light"
                        }`}
                        style={{ height: 2 }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="col-12 col-lg-8 col-xl-9">
              {errorMsg && (
                <Alert
                  variant="danger"
                  className="mb-4 rounded-4 shadow-sm fw-semibold border-0 small"
                >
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
                    type="button"
                    className={`btn btn-light border px-4 py-2 rounded-3 fw-semibold small ${
                      currentStep === 1 ? "invisible" : ""
                    }`}
                    onClick={prevStep}
                    disabled={isSubmitting}
                  >
                    <ArrowLeft size={16} className="me-2" /> Kembali
                  </button>

                  <button
                    type="button"
                    className="btn btn-primary px-4 px-md-5 py-2 rounded-3 fw-bold d-flex align-items-center shadow-sm small"
                    onClick={currentStep === 4 ? handleSubmit : nextStep}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={16} className="me-2 animate-spin" />
                        Memproses...
                      </>
                    ) : currentStep === 4 ? (
                      "Ajukan Pengiriman"
                    ) : (
                      "Lanjutkan"
                    )}

                    {!isSubmitting && currentStep !== 4 && (
                      <ChevronRight size={16} className="ms-2" />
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
