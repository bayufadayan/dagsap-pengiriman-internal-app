import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Modal } from "react-bootstrap";
import { ArrowLeft, Check, ChevronRight, Loader2, AlertCircle } from "lucide-react";

import UserLayout from "@/layouts/UserLayout";

import StepInformation from "@/components/features/user/create-shipment/StepInformation";
import StepRoutes from "@/components/features/user/create-shipment/StepRoutes";
import StepReview from "@/components/features/user/create-shipment/StepReview";

import useCreateShipmentStore from "@/stores/createShipmentStore";
import {
  useCreateShipmentMutation,
  useUploadShipmentImagesMutation,
} from "@/hooks/mutations/useShipmentMutations";
import {
  getFirstZodErrorMessage,
  getShipmentFormErrorStep,
  shipmentFormSchema,
  validateShipmentStep,
} from "@/lib/validations/shipmentFormSchema";
import { getApiErrorMessage } from "@/lib/utils/apiError";
import {
  buildCreateShipmentPayload,
  collectShipmentImageFiles,
} from "@/lib/utils/createShipmentPayload";

const STEPS = [
  { id: 1, label: "Informasi", desc: "Data dasar pengiriman" },
  { id: 2, label: "Destinasi", desc: "Lokasi, penerima & barang" },
  { id: 3, label: "Review", desc: "Cek ulang & kirim" },
];

export default function CreateShipmentPage() {
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState(null);

  const storeData = useCreateShipmentStore();

  const imageFiles = useMemo(() => collectShipmentImageFiles(storeData), [storeData]);

  const uploadImagesMutation = useUploadShipmentImagesMutation();
  const createShipmentMutation = useCreateShipmentMutation({
    onSuccess: (response) => {
      storeData.resetForm();

      const createdShipmentId = response?.data?.id;
      const createdShipmentCode = response?.data?.shipment_code;
      const detailTarget = createdShipmentId || createdShipmentCode;

      navigate(detailTarget ? `/user/shipments/${detailTarget}` : "/user/shipments", {
        replace: true,
      });
    },
  });

  function goToStep(step) {
    setErrorMsg(null);
    setCurrentStep(step);
  }

  function nextStep() {
    setErrorMsg(null);

    const validation = validateShipmentStep(currentStep, storeData);

    if (!validation.success) {
      setErrorMsg(getFirstZodErrorMessage(validation.error));
      return;
    }

    setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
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
      let uploadedImageUrls = {};

      if (imageFiles.length > 0) {
        const formData = new FormData();

        imageFiles.forEach(({ tempId, file }) => {
          formData.append(tempId, file);
        });

        const uploadResponse = await uploadImagesMutation.mutateAsync(formData);
        uploadedImageUrls = uploadResponse?.data || {};
      }

      const payload = buildCreateShipmentPayload(storeData, uploadedImageUrls);

      await createShipmentMutation.mutateAsync(payload);
    } catch (error) {
      setErrorMsg(getApiErrorMessage(error, "Terjadi kesalahan saat membuat pengiriman."));
    }
  }

  const isSubmitting = uploadImagesMutation.isPending || createShipmentMutation.isPending;
  const submitText = uploadImagesMutation.isPending
    ? "Mengupload gambar..."
    : createShipmentMutation.isPending
      ? "Mengirim data..."
      : "Kirim Pengiriman";

  return (
    <UserLayout hideBottomNav>
      <div className="bg-light min-vh-100 pb-5">
        <div className="bg-white border-bottom px-4 py-3 sticky-top z-3">
          <div className="container-fluid max-w-1200 d-flex align-items-center gap-3">
            <button
              type="button"
              className="btn btn-light rounded-circle p-2 border"
              onClick={() => navigate(-1)}
              disabled={isSubmitting}
              aria-label="Kembali"
            >
              <ArrowLeft size={18} />
            </button>

            <div>
              <h1 className="fs-5 fw-bold mb-0">Buat Pengiriman Baru</h1>
              <span className="small text-secondary d-md-none">
                Langkah {currentStep} dari {STEPS.length}
              </span>
            </div>
          </div>
        </div>

        <div className="container-fluid py-4" style={{ maxWidth: "1120px" }}>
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
                      <button
                        key={step.id}
                        type="button"
                        className="btn text-start p-0 border-0 bg-transparent d-flex align-items-start gap-3 position-relative"
                        onClick={() => goToStep(step.id)}
                        disabled={isSubmitting}
                      >
                        {step.id < STEPS.length && (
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
                      </button>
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

                    {step.id < STEPS.length && (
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
              <Modal show={!!errorMsg} onHide={() => setErrorMsg("")} centered>
                <Modal.Header className="border-0 pb-0">
                  <div className="d-flex align-items-center gap-2 text-danger fw-bold">
                    <AlertCircle size={20} />
                    <span>Terjadi Kesalahan</span>
                  </div>
                  <button type="button" className="btn-close" onClick={() => setErrorMsg("")} />
                </Modal.Header>
                <Modal.Body className="pt-2 pb-1 text-muted small">{errorMsg}</Modal.Body>
                <Modal.Footer className="border-0 pt-0">
                  <button
                    type="button"
                    className="btn btn-danger px-4 rounded-3 fw-semibold small"
                    onClick={() => setErrorMsg("")}
                  >
                    Tutup
                  </button>
                </Modal.Footer>
              </Modal>

              <div
                className="card border-0 shadow-sm rounded-4 overflow-hidden d-flex flex-column"
                style={{ minHeight: "65vh" }}
              >
                <main className="p-4 p-lg-5 flex-grow-1">
                  {currentStep === 1 && <StepInformation />}
                  {currentStep === 2 && <StepRoutes />}
                  {currentStep === 3 && <StepReview setStep={setCurrentStep} />}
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
                    onClick={currentStep === STEPS.length ? handleSubmit : nextStep}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={16} className="me-2 animate-spin" />
                        {submitText}
                      </>
                    ) : currentStep === STEPS.length ? (
                      submitText
                    ) : (
                      "Lanjut"
                    )}

                    {!isSubmitting && currentStep !== STEPS.length && (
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
