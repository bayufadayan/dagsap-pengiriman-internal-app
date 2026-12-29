import { ArrowLeft, ArrowRight, Check, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";

import { updateBaApprovalFlow } from "@/features/admin/api/berita-acara/adminBaApprovalFlowApi";

function formatSteps(steps) {
  return steps.map((step, index) => ({
    sequence: index + 1,
    label: step.label.trim(),
    role: step.role,
    position: (step.position ?? "").trim(),
    can_request_revision: step.role === "verificator" && Boolean(step.can_request_revision),
    can_reject: step.role === "verificator" && (step.can_reject ?? true),
  }));
}

function hasStepChanges(steps, originalSteps) {
  const formatted = formatSteps(steps);
  const original = [...(originalSteps ?? [])].sort((a, b) => a.sequence - b.sequence);
  return formatted.length !== original.length || formatted.some((step, index) => {
    const previous = original[index];
    return !previous || step.sequence !== previous.sequence || step.label !== previous.label ||
      step.role !== previous.role || step.position !== (previous.position ?? "") ||
      step.can_request_revision !== (previous.role === "verificator" && Boolean(previous.can_request_revision)) ||
      step.can_reject !== (previous.role === "verificator" && (previous.can_reject ?? true));
  });
}

export default function BaTypeFlowEditor({ flow, statusIndicator, saving, setSaving, onCancel, onSaved, onDirtyChange }) {
  const [steps, setSteps] = useState(() => [...(flow.steps ?? [])]
    .sort((a, b) => a.sequence - b.sequence)
    .map((step) => ({ ...step, rowId: String(step.id) })));
  const [error, setError] = useState("");
  const dirty = hasStepChanges(steps, flow.steps);

  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);

  function updateStep(index, changes) {
    setSteps((current) => current.map((step, i) => i === index ? { ...step, ...changes } : step));
  }

  function moveStep(index, direction) {
    const target = index + direction;
    if (index < 1 || target < 1 || target >= steps.length) return;
    setSteps((current) => {
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function addStep() {
    setSteps((current) => [...current, { rowId: crypto.randomUUID(), label: "", role: "verificator", position: "" }]);
  }

  async function save(event) {
    event.preventDefault();
    setError("");
    if (!steps.length || steps.some((step) => !step.label.trim())) {
      setError("Lengkapi label setiap step.");
      return;
    }

    const formattedSteps = formatSteps(steps);
    const stepsChanged = hasStepChanges(steps, flow.steps);
    const payload = {};
    if (stepsChanged) payload.steps = formattedSteps;
    if (!Object.keys(payload).length) {
      onCancel();
      return;
    }

    setSaving(true);
    try {
      const updated = await updateBaApprovalFlow(flow.id, payload);
      onSaved(updated);
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Flow gagal disimpan. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="ba-type-flow__card ba-type-flow__editor" onSubmit={save}>
      {error && <div className="alert alert-danger mb-0" role="alert">{error}</div>}
      <p className="ba-type-flow__permission-hint">Setujui selalu tersedia. Izin tindakan berlaku untuk BA yang diajukan setelah perubahan disimpan.</p>
      <div className="ba-type-flow__editor-timeline">
        <div className="ba-type-flow__timeline-toolbar">
          <div className="ba-type-flow__icon-actions">
            <button type="button" className="ba-type-flow__add-step" aria-label="Tambah Step" title="Tambah Step" disabled={saving} onClick={addStep}><Plus size={18} aria-hidden="true" /></button>
            <span className="ba-type-flow__action-divider" aria-hidden="true" />
            <button type="button" className="ba-type-flow__icon-button ba-type-flow__icon-button--cancel" aria-label="Batal edit Flow" title="Batal" disabled={saving} onClick={onCancel}><X size={17} aria-hidden="true" /></button>
            <button type="submit" className="ba-type-flow__icon-button ba-type-flow__icon-button--save" aria-label="Simpan Flow" title="Simpan Flow" disabled={saving}><Check size={17} aria-hidden="true" /></button>
          </div>
        </div>
        <div className="ba-type-flow__timeline-scroll scrollbar-thin-x" role="region" aria-label="Edit alur flow" tabIndex={0}>
          <div className="ba-type-flow__edit-timeline">
            <ol className="ba-type-flow__steps ba-type-flow__steps--editing">
              {steps.map((step, index) => (
                <li className="ba-type-flow__step" key={step.rowId}>
                  {index > 0 && (
                    <button type="button" className="ba-type-flow__remove-step" aria-label={`Hapus step ${index + 1}`} title={flow.status === "active" && steps.length <= 2 ? "Flow Aktif memerlukan minimal satu Verifikator" : "Hapus step"} disabled={saving || (flow.status === "active" && steps.length <= 2)} onClick={() => setSteps((current) => current.filter((_, i) => i !== index))}><X size={13} aria-hidden="true" /></button>
                  )}
                  <span className="ba-type-flow__number" aria-hidden="true">{index + 1}</span>
                  <div className="ba-type-flow__step-info">
                    <input
                      className="ba-type-flow__edit-label"
                      size={Math.max(step.label.length, 4)}
                      aria-label={`Label step ${index + 1}`}
                      placeholder="Nama step"
                      maxLength={100}
                      required
                      disabled={saving}
                      value={step.label}
                      onChange={(event) => updateStep(index, { label: event.target.value })}
                    />
                    <div className="ba-type-flow__edit-role">
                      <span className="ba-type-flow__edit-role-chip">
                        {step.role === (index === 0 ? "creator" : "verificator") ? (
                          index === 0 ? "Creator" : "Verifikator"
                        ) : (
                          <select
                            className="ba-type-flow__edit-role-select"
                            aria-label={`Perbaiki peran step ${index + 1}`}
                            value={step.role}
                            disabled={saving}
                            onChange={(event) => updateStep(index, { role: event.target.value })}
                          >
                            <option value={step.role} disabled>{step.role === "creator" ? "Creator" : "Verifikator"}</option>
                            <option value={index === 0 ? "creator" : "verificator"}>
                              {index === 0 ? "Creator" : "Verifikator"}
                            </option>
                          </select>
                        )}
                      </span>
                    </div>
                    <input
                      className="ba-type-flow__edit-position"
                      size={Math.max((step.position ?? "").length, 6)}
                      aria-label={`Posisi step ${index + 1}`}
                      placeholder="Posisi (opsional)"
                      maxLength={100}
                      disabled={saving}
                      value={step.position ?? ""}
                      onChange={(event) => updateStep(index, { position: event.target.value })}
                    />
                    {step.role === "verificator" && (
                      <fieldset className="ba-type-flow__permissions">
                        <legend>Tindakan</legend>
                        <label><input type="checkbox" aria-label={`Izinkan revisi step ${index + 1}`} checked={Boolean(step.can_request_revision)} disabled={saving} onChange={(event) => updateStep(index, { can_request_revision: event.target.checked })} /> Minta revisi</label>
                        <label><input type="checkbox" aria-label={`Izinkan penolakan step ${index + 1}`} checked={step.can_reject ?? true} disabled={saving} onChange={(event) => updateStep(index, { can_reject: event.target.checked })} /> Tolak</label>
                      </fieldset>
                    )}
                    {index > 0 && (
                      <div className="ba-type-flow__edit-actions">
                        <button type="button" className="btn btn-sm btn-outline-secondary" aria-label={`Pindah step ${index + 1} ke kiri`} disabled={saving || index === 1} onClick={() => moveStep(index, -1)}><ArrowLeft size={14} aria-hidden="true" /></button>
                        <button type="button" className="btn btn-sm btn-outline-secondary" aria-label={`Pindah step ${index + 1} ke kanan`} disabled={saving || index === steps.length - 1} onClick={() => moveStep(index, 1)}><ArrowRight size={14} aria-hidden="true" /></button>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ol>
            {statusIndicator}
          </div>
        </div>
      </div>
    </form>
  );
}
