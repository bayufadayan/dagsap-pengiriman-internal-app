import "./CreateShipmentModal.css";

import { Modal } from "react-bootstrap";

import useCreateShipmentDraft from "./context/useCreateShipmentDraft";
import CreateShipmentStepOne from "./steps/CreateShipmentStepOne";
import CreateShipmentStepThree from "./steps/CreateShipmentStepThree";
import CreateShipmentStepTwo from "./steps/CreateShipmentStepTwo";

export default function CreateShipmentModal({ show = false, currentUser, onClose, onSubmit }) {
  const form = useCreateShipmentDraft(currentUser);

  function handleSubmit(payload) {
    onSubmit?.(payload);
  }

  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      scrollable
      size="lg"
      className="create-shipment-modal"
      aria-labelledby="create-shipment-modal-title"
    >
      <Modal.Header closeButton closeLabel="Tutup pembuatan pengiriman">
        <div className="create-shipment-modal__header">
          <div>
            <Modal.Title id="create-shipment-modal-title" as="h2">
              Buat Pengiriman Baru
            </Modal.Title>

            <p>Lengkapi data pengiriman dalam tiga langkah.</p>
          </div>

          <span>{form.step}/3</span>
        </div>
      </Modal.Header>

      <div className="create-shipment-modal__progress" aria-label={`Langkah ${form.step} dari 3`}>
        <span
          style={{
            width: `${(form.step / 3) * 100}%`,
          }}
        />
      </div>

      <Modal.Body>
        {form.step === 1 && <CreateShipmentStepOne form={form} onCancel={onClose} />}

        {form.step === 2 && <CreateShipmentStepTwo form={form} />}

        {form.step === 3 && <CreateShipmentStepThree form={form} onSubmit={handleSubmit} />}
      </Modal.Body>
    </Modal>
  );
}
