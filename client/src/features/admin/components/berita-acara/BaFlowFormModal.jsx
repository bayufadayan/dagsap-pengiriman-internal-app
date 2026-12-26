import "./BaFlowFormModal.css";

import { Info, ListOrdered, Settings2 } from "lucide-react";
import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import {
  createBaApprovalFlow,
  updateBaApprovalFlow,
} from "@/features/admin/api/berita-acara/adminBaApprovalFlowApi";
import { getBaTypes } from "@/features/admin/api/berita-acara/adminBaTypeApi";

import BaFlowFormModalStepTable from "./BaFlowFormModalStepTable";

export default function BaFlowFormModal({ flow, initialTypeId = "", onClose, onSaved }) {
  const isEditMode = Boolean(flow);
  const [typeId, setTypeId] = useState(isEditMode ? String(flow.ba_type_id) : initialTypeId);
  const [name, setName] = useState(flow?.name ?? "");
  const [status, setStatus] = useState(flow?.status ?? "draft");
  const [steps, setSteps] = useState(() => {
    if (isEditMode) {
      return flow.steps.map((step) => ({
        ...step,
        rowId: crypto.randomUUID(),
      }));
    }

    return [
      {
        rowId: crypto.randomUUID(),
        label: "Creator",
        role: "creator",
        position: "",
      },
    ];
  });

  const [baTypes, setBaTypes] = useState([]);
  const [isLoadingTypes, setIsLoadingTypes] = useState(true);
  const [typeError, setTypeError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const isSubmitDisabled = isSaving || isLoadingTypes || Boolean(typeError);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBaTypes() {
      try {
        const data = await getBaTypes({
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setBaTypes(data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setTypeError(error.response?.data?.message ?? "Daftar type gagal dimuat.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingTypes(false);
        }
      }
    }

    fetchBaTypes();

    return () => controller.abort();
  }, []);

  function hasStepsChanged(formattedSteps) {
    if (flow.steps.length !== formattedSteps.length) {
      return true;
    }

    return formattedSteps.some((step, index) => {
      const original = flow.steps[index];

      return (
        step.label !== original.label ||
        step.role !== original.role ||
        step.position !== (original.position ?? "")
      );
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const formattedSteps = steps.map((step, index) => ({
      sequence: index + 1,
      label: step.label.trim(),
      role: step.role,
      position: (step.position ?? "").trim(),
    }));

    const hasEmptyLabel = formattedSteps.some((step) => !step.label);

    if (!typeId || !name.trim() || hasEmptyLabel) {
      setError("Lengkapi type, nama flow, dan label setiap step.");
      return;
    }

    setIsSaving(true);

    try {
      if (isEditMode) {
        const payload = {
          name: name.trim(),
        };

        if (status !== flow.status) {
          payload.status = status;
        }

        if (hasStepsChanged(formattedSteps)) {
          payload.steps = formattedSteps;
        }

        await updateBaApprovalFlow(flow.id, payload);
      } else {
        const payload = {
          ba_type_id: typeId,
          name: name.trim(),
          status,
          steps: formattedSteps,
        };

        await createBaApprovalFlow(payload);
      }

      onSaved();
    } catch (error) {
      setError(error.response?.data?.message ?? "Flow gagal disimpan.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal
      show
      centered
      size="xl"
      dialogClassName="ba-flow-form__dialog"
      scrollable
      backdrop="static"
      onHide={isSaving ? undefined : onClose}
    >
      <form className="ba-flow-form__form" onSubmit={handleSubmit}>
        <Modal.Header closeButton={!isSaving}>
          <Modal.Title className="ba-flow-form__title">
            <ListOrdered size={22} aria-hidden="true" />
            {isEditMode ? "Edit Flow" : "Buat Flow"}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="ba-flow-form__body">
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          {typeError && (
            <div className="alert alert-danger" role="alert">
              {typeError}
            </div>
          )}

          <div className="ba-flow-form__layout">
            <section className="ba-flow-form__config" aria-labelledby="ba-flow-config-title">
              <div className="ba-flow-form__section-heading">
                <span className="ba-flow-form__section-icon"><Settings2 size={18} aria-hidden="true" /></span>
                <div>
                  <h3 id="ba-flow-config-title">Konfigurasi Flow</h3>
                  <p>Atur jenis, nama, dan status flow.</p>
                </div>
              </div>
              <div className="ba-flow-form__fields">
                <div>
                  <label className="form-label" htmlFor="ba-flow-type">
                    Type BA *
                  </label>
                  <select
                    id="ba-flow-type"
                    className="form-select"
                    required
                    value={typeId}
                    disabled={isEditMode || isSubmitDisabled}
                    onChange={(event) => setTypeId(event.target.value)}
                  >
                    <option value="">{isLoadingTypes ? "Memuat type..." : "Pilih type BA"}</option>
                    {baTypes.map((type) => (
                      <option key={type.id} value={String(type.id)}>
                        {type.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label" htmlFor="ba-flow-name">
                    Nama Flow *
                  </label>
                  <input
                    id="ba-flow-name"
                    className="form-control"
                    required
                    maxLength={100}
                    placeholder="Contoh: Flow BA FAT"
                    value={name}
                    disabled={isSaving}
                    onChange={(event) => setName(event.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="ba-flow-status">
                    Status
                  </label>
                  <select
                    id="ba-flow-status"
                    className="form-select"
                    value={status}
                    disabled={isSaving || !isEditMode || Boolean(flow?.is_default)}
                    onChange={(event) => setStatus(event.target.value)}
                  >
                    <option value="draft">Draft</option>
                    <option value="active" disabled={flow?.default_mapping_status !== "active"}>Aktif</option>
                    <option value="inactive" disabled={Boolean(flow?.is_default)}>
                      Nonaktif
                    </option>
                  </select>
                </div>
              </div>
              <div className="ba-flow-form__hint">
                <Info size={16} aria-hidden="true" />
                <p>Flow baru berstatus Draft sampai mapping default aktif. Ganti Flow Default sebelum mengubah statusnya.</p>
              </div>
            </section>
            <section className="ba-flow-form__steps" aria-label="Urutan step verifikasi">
              <BaFlowFormModalStepTable steps={steps} setSteps={setSteps} isSaving={isSaving} status={status} />
            </section>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <button
            type="button"
            className="btn btn-outline-secondary"
            disabled={isSaving}
            onClick={onClose}
          >
            Batal
          </button>

          <button type="submit" className="btn btn-primary" disabled={isSubmitDisabled}>
            {isSaving ? "Menyimpan..." : "Simpan"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
