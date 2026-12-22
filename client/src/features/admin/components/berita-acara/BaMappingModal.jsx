import "./BaMappingModal.css";

import { Info, UsersRound } from "lucide-react";
import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import MySearchSelectField from "@/components/ui/MySearchSelectField";
import {
  createBaPicMapping,
  getBaPicMapping,
  updateBaPicMapping,
} from "@/features/admin/api/berita-acara/adminBaPicMappingApi";

export default function BaMappingModal({
  mapping,
  types,
  flows,
  roles,
  initialTypeId,
  initialFlowId,
  onClose,
  onSaved,
}) {
  const existingFlow = flows.find(
    (flow) => String(flow.id) === String(mapping?.ba_approval_flow_id),
  );
  const [typeId, setTypeId] = useState(
    existingFlow ? String(existingFlow.ba_type_id) : initialTypeId,
  );
  const [flowId, setFlowId] = useState(
    mapping ? String(mapping.ba_approval_flow_id) : initialFlowId,
  );
  const [name, setName] = useState(mapping?.name ?? "");
  const [status, setStatus] = useState(mapping?.status ?? "draft");
  const [assignments, setAssignments] = useState({});
  const [original, setOriginal] = useState({});
  const [loading, setLoading] = useState(Boolean(mapping));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const flow = flows.find((item) => String(item.id) === flowId);
  const verifierSteps = flow?.steps.filter((step) => step.role === "verificator") ?? [];

  useEffect(() => {
    if (!mapping) return undefined;
    const controller = new AbortController();
    async function loadDetail() {
      try {
        const data = await getBaPicMapping(mapping.id, { signal: controller.signal });
        if (!controller.signal.aborted) {
          const values = Object.fromEntries(
            data.steps.map((step) => [String(step.ba_approval_flow_step_id), step.user_id]),
          );
          setAssignments(values);
          setOriginal(values);
        }
      } catch (requestError) {
        if (!controller.signal.aborted)
          setError(requestError.response?.data?.message ?? "Detail mapping gagal dimuat.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadDetail();
    return () => controller.abort();
  }, [mapping]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (
      !flow ||
      !flow.steps.length ||
      verifierSteps.some((step) => !assignments[String(step.id)])
    ) {
      setError("Pilih flow dan PIC untuk setiap step Verifikator.");
      return;
    }
    const steps = verifierSteps.map((step) => ({
      ba_approval_flow_step_id: String(step.id),
      user_id: assignments[String(step.id)],
    }));
    setSaving(true);
    try {
      if (mapping) {
        const payload = { name: name.trim() };
        if (status !== mapping.status) payload.status = status;
        if (
          verifierSteps.some((step) => assignments[String(step.id)] !== original[String(step.id)])
        )
          payload.steps = steps;
        await updateBaPicMapping(mapping.id, payload);
      } else {
        await createBaPicMapping({ ba_approval_flow_id: flowId, name: name.trim(), steps });
      }
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Mapping gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      show
      centered
      size="xl"
      dialogClassName="ba-mapping-modal__dialog"
      scrollable
      backdrop="static"
      onHide={saving ? undefined : onClose}
    >
      <form className="ba-mapping-modal__form" onSubmit={handleSubmit}>
        <Modal.Header closeButton={!saving}>
          <Modal.Title className="ba-mapping-modal__title">
            <UsersRound size={22} aria-hidden="true" />
            {mapping ? "Edit Mapping PIC" : "Buat Mapping PIC"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="ba-mapping-modal__body">
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}
          <div className="ba-mapping-modal__layout">
            <section className="ba-mapping-modal__config" aria-labelledby="ba-mapping-config-title">
              <h3 id="ba-mapping-config-title">Konfigurasi Mapping</h3>
              <p className="ba-mapping-modal__description">Pilih type, flow, dan nama mapping.</p>
              <div className="ba-mapping-modal__fields">
                <div>
                  <label className="form-label" htmlFor="ba-mapping-type">
                    Type BA *
                  </label>
                  <select
                    id="ba-mapping-type"
                    className="form-select"
                    value={typeId}
                    required
                    disabled={saving || Boolean(mapping)}
                    onChange={(event) => {
                      setTypeId(event.target.value);
                      setFlowId("");
                      setAssignments({});
                    }}
                  >
                    <option value="">Pilih Type</option>
                    {types.map((type) => (
                      <option key={type.id} value={String(type.id)}>
                        {type.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label" htmlFor="ba-mapping-flow">
                    Flow *
                  </label>
                  <select
                    id="ba-mapping-flow"
                    className="form-select"
                    value={flowId}
                    required
                    disabled={saving || Boolean(mapping) || !typeId}
                    onChange={(event) => {
                      setFlowId(event.target.value);
                      setAssignments({});
                    }}
                  >
                    <option value="">Pilih Flow</option>
                    {flows
                      .filter((item) => String(item.ba_type_id) === typeId)
                      .map((item) => (
                        <option key={item.id} value={String(item.id)}>
                          {item.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="form-label" htmlFor="ba-mapping-name">
                    Nama Mapping *
                  </label>
                  <input
                    id="ba-mapping-name"
                    className="form-control"
                    maxLength={100}
                    required
                    value={name}
                    disabled={saving}
                    placeholder="Contoh: Mapping BA FAT"
                    onChange={(event) => setName(event.target.value)}
                  />
                </div>
                {mapping && (
                  <div>
                    <label className="form-label" htmlFor="ba-mapping-status">
                      Status
                    </label>
                    <select
                      id="ba-mapping-status"
                      className="form-select"
                      value={status}
                      disabled={saving}
                      onChange={(event) => setStatus(event.target.value)}
                    >
                      <option value="draft" disabled={mapping.is_default}>
                        Draft
                      </option>
                      <option value="active">Aktif</option>
                      <option value="inactive" disabled={mapping.is_default}>
                        Nonaktif
                      </option>
                    </select>
                  </div>
                )}
              </div>
            </section>
            <section className="ba-mapping-modal__assignments" aria-labelledby="ba-mapping-pic-title">
              <h3 id="ba-mapping-pic-title">PIC per Step Verifikator</h3>
              {flow && (
                <div>
                  <div className="ba-mapping-modal__hint">
                    <Info size={16} aria-hidden="true" />
                    <p>Step Creator otomatis menggunakan user yang sedang membuat BA.</p>
                  </div>
                  {loading ? (
                    <p className="text-muted mt-2">Memuat PIC...</p>
                  ) : verifierSteps.length === 0 ? (
                    <p className="text-muted mt-2">Flow ini tidak memiliki step Verifikator.</p>
                  ) : (
                    <div className="d-flex flex-column gap-3 mt-3">
                      {verifierSteps.map((step) => {
                        const stepId = String(step.id);
                        const options = roles
                          .filter((entry) => entry.role === step.role && entry.user?.is_active)
                          .map((entry) => ({
                            value: entry.user_id,
                            label: `${entry.user.name}${entry.user.employee_id ? ` (${entry.user.employee_id})` : ""}`,
                          }));
                        const selected = options.find((option) => option.value === assignments[stepId]);
                        return (
                          <MySearchSelectField
                            key={stepId}
                            label={`${step.sequence}. ${step.label} (Verifikator)`}
                            options={options}
                            value={
                              selected ??
                              (assignments[stepId]
                                ? {
                                    value: assignments[stepId],
                                    label: `${assignments[stepId]} (tidak tersedia)`,
                                  }
                                : null)
                            }
                            isDisabled={saving}
                            placeholder="Cari dan pilih PIC"
                            onChange={(option) =>
                              setAssignments((current) => ({
                                ...current,
                                [stepId]: option?.value ?? "",
                              }))
                            }
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
              {!flow && (
                <p className="ba-mapping-modal__empty">Pilih type dan flow untuk menentukan PIC setiap step.</p>
              )}
            </section>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-outline-secondary"
            disabled={saving}
            onClick={onClose}
          >
            Batal
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving || loading}>
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
