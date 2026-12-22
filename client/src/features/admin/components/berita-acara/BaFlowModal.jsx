import { GripVertical } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Modal from "react-bootstrap/Modal";

import {
  createBaApprovalFlow,
  updateBaApprovalFlow,
} from "@/features/admin/api/berita-acara/adminBaApprovalFlowApi";
import { getBaTypes } from "@/features/admin/api/berita-acara/adminBaTypeApi";

export default function BaFlowModal({ flow, initialTypeId = "", onClose, onSaved }) {
  const [typeId, setTypeId] = useState(flow ? String(flow.ba_type_id) : initialTypeId);
  const [name, setName] = useState(flow?.name ?? "");
  const [status, setStatus] = useState(flow?.status ?? "draft");
  const [steps, setSteps] = useState(
    flow
      ? flow.steps.map((step) => ({ ...step, rowId: crypto.randomUUID() }))
      : [{ rowId: crypto.randomUUID(), label: "Creator", role: "creator", position: "" }],
  );
  const draggedStep = useRef(null);
  const [types, setTypes] = useState([]);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [typeError, setTypeError] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function loadTypes() {
      try {
        const data = await getBaTypes({ signal: controller.signal });
        if (!controller.signal.aborted) setTypes(data);
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setTypeError(requestError.response?.data?.message ?? "Daftar type gagal dimuat.");
        }
      } finally {
        if (!controller.signal.aborted) setLoadingTypes(false);
      }
    }
    loadTypes();
    return () => controller.abort();
  }, []);

  function updateStep(index, field, value) {
    setSteps((current) =>
      current.map((step, i) => (i === index ? { ...step, [field]: value } : step)),
    );
  }

  function moveStep(index, target) {
    setSteps((current) => {
      const next = [...current];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const cleanSteps = steps.map((step, index) => ({
      sequence: index + 1,
      label: step.label.trim(),
      role: step.role,
      position: (step.position ?? "").trim(),
    }));
    if (!name.trim() || !typeId || cleanSteps.some((step) => !step.label)) {
      setError("Lengkapi type, nama flow, dan label setiap step.");
      return;
    }

    const originalSteps = flow?.steps.map(({ label, role, position }) => ({
      label,
      role,
      position: position ?? "",
    }));
    setSaving(true);
    try {
      if (flow) {
        const payload = { name: name.trim() };
        if (status !== flow.status) payload.status = status;
        if (
          JSON.stringify(
            cleanSteps.map(({ label, role, position }) => ({ label, role, position })),
          ) !== JSON.stringify(originalSteps)
        )
          payload.steps = cleanSteps;
        await updateBaApprovalFlow(flow.id, payload);
      } else {
        await createBaApprovalFlow({
          ba_type_id: typeId,
          name: name.trim(),
          status,
          steps: cleanSteps,
        });
      }
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Flow gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      show
      centered
      size="lg"
      scrollable
      backdrop="static"
      onHide={saving ? undefined : onClose}
    >
      <form className="ba-flow__form" onSubmit={handleSubmit}>
        <Modal.Header closeButton={!saving}>
          <Modal.Title>{flow ? "Edit Flow" : "Buat Flow"}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="ba-flow__form-body">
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
          <div>
            <label className="form-label" htmlFor="ba-flow-type">
              Type BA *
            </label>
            <select
              id="ba-flow-type"
              className="form-select"
              required
              value={typeId}
              disabled={Boolean(flow) || saving || loadingTypes || Boolean(typeError)}
              onChange={(event) => setTypeId(event.target.value)}
            >
              <option value="">{loadingTypes ? "Memuat type..." : "Pilih type BA"}</option>
              {types.map((type) => (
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
              disabled={saving}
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
              disabled={saving}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="draft">Draft</option>
              <option value="active">Aktif</option>
              <option value="inactive" disabled={Boolean(flow?.is_default)}>
                Nonaktif
              </option>
            </select>
            <p className="ba-flow__hint mt-2 mb-0">
              Flow default baru berstatus Draft sampai mapping default aktif.
            </p>
          </div>
          <div>
            <div className="ba-flow__form-heading">
              <strong>Urutan Step</strong>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                disabled={saving}
                onClick={() =>
                  setSteps((current) => [
                    ...current,
                    { rowId: crypto.randomUUID(), label: "", role: "verificator", position: "" },
                  ])
                }
              >
                Tambah Step
              </button>
            </div>
            <p className="ba-flow__hint">
              Geser step untuk mengubah urutan. Creator tetap di urutan pertama.
            </p>
            <div className="table-responsive">
              <table className="table align-middle ba-flow__editor-table">
                <thead>
                  <tr>
                    <th scope="col">Urutan</th>
                    <th scope="col">Label *</th>
                    <th scope="col">Role *</th>
                    <th scope="col">Posisi</th>
                    <th scope="col">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {steps.map((step, index) => (
                    <tr
                      key={step.rowId}
                      onDragOver={(event) => {
                        if (index > 0 && draggedStep.current !== null) event.preventDefault();
                      }}
                      onDrop={(event) => {
                        event.preventDefault();
                        const from = draggedStep.current;
                        if (from !== null && index > 0 && from !== index) moveStep(from, index);
                        draggedStep.current = null;
                      }}
                    >
                      <td>
                        <div className="ba-flow__order">
                          {index > 0 && (
                            <span
                              className="ba-flow__drag"
                              draggable={!saving}
                              title="Geser untuk mengubah urutan"
                              aria-hidden="true"
                              onDragStart={(event) => {
                                draggedStep.current = index;
                                event.dataTransfer.effectAllowed = "move";
                                event.dataTransfer.setData("text/plain", String(index));
                              }}
                              onDragEnd={() => {
                                draggedStep.current = null;
                              }}
                            >
                              <GripVertical size={16} />
                            </span>
                          )}
                          {index + 1}
                        </div>
                      </td>
                      <td>
                        <input
                          aria-label={`Label step ${index + 1}`}
                          className="form-control"
                          required
                          maxLength={100}
                          placeholder={index === 0 ? "Contoh: Pembuat BA" : "Contoh: Verifikator"}
                          value={step.label}
                          disabled={saving}
                          onChange={(event) => updateStep(index, "label", event.target.value)}
                        />
                      </td>
                      <td>
                        <select
                          className="form-select"
                          aria-label={`Role step ${index + 1}`}
                          value={step.role}
                          disabled={saving || index === 0}
                          onChange={(event) => updateStep(index, "role", event.target.value)}
                        >
                          <option value="creator">Creator</option>
                          <option value="verificator">Verifikator</option>
                        </select>
                      </td>
                      <td>
                        <input
                          aria-label={`Posisi step ${index + 1}`}
                          className="form-control"
                          maxLength={100}
                          placeholder="Contoh: Manager Finance"
                          value={step.position ?? ""}
                          disabled={saving}
                          onChange={(event) => updateStep(index, "position", event.target.value)}
                        />
                      </td>
                      <td>
                        {index > 0 && (
                          <div className="d-flex gap-1">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary"
                              aria-label={`Naikkan step ${index + 1}`}
                              disabled={saving || index === 1}
                              onClick={() => moveStep(index, index - 1)}
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary"
                              aria-label={`Turunkan step ${index + 1}`}
                              disabled={saving || index === steps.length - 1}
                              onClick={() => moveStep(index, index + 1)}
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              disabled={saving}
                              onClick={() =>
                                setSteps((current) => current.filter((_, i) => i !== index))
                              }
                            >
                              Hapus
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onClose}
            disabled={saving}
          >
            Batal
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving || loadingTypes || Boolean(typeError)}
          >
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
