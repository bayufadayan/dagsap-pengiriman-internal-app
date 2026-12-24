import { ArrowLeft, ArrowRight, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { updateBaApprovalFlow } from "@/features/admin/api/berita-acara/adminBaApprovalFlowApi";

import { getVerifierOrdinal } from "./baTypeFlowSteps";

export default function BaTypeFlowEditor({ flow, saving, setSaving, onCancel, onSaved }) {
  const [name, setName] = useState(flow.name);
  const [status, setStatus] = useState(flow.status);
  const [steps, setSteps] = useState(() => [...(flow.steps ?? [])]
    .sort((a, b) => a.sequence - b.sequence)
    .map((step) => ({ ...step, rowId: String(step.id) })));
  const [error, setError] = useState("");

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
    if (!name.trim() || !steps.length || steps.some((step) => !step.label.trim())) {
      setError("Lengkapi nama flow dan label setiap step.");
      return;
    }

    const formattedSteps = steps.map((step, index) => ({
      sequence: index + 1,
      label: step.label.trim(),
      role: step.role,
      position: (step.position ?? "").trim(),
    }));
    const originalSteps = [...(flow.steps ?? [])].sort((a, b) => a.sequence - b.sequence);
    const stepsChanged = formattedSteps.length !== originalSteps.length || formattedSteps.some((step, index) => {
      const original = originalSteps[index];
      return !original || step.sequence !== original.sequence || step.label !== original.label ||
        step.role !== original.role || step.position !== (original.position ?? "");
    });
    const payload = { name: name.trim() };
    if (status !== flow.status) payload.status = status;
    if (stepsChanged) payload.steps = formattedSteps;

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
      <div className="ba-type-flow__editor-header">
        <label>
          {flow.is_default ? "Default" : "Nama Flow"}
          <input className="form-control form-control-sm" value={name} maxLength={100} required disabled={saving} onChange={(event) => setName(event.target.value)} />
        </label>
        <label>
          Status
          <select className="form-select form-select-sm" value={status} disabled={saving} onChange={(event) => setStatus(event.target.value)}>
            <option value="draft">Draft</option>
            <option value="active">Aktif</option>
            <option value="inactive" disabled={flow.is_default}>Nonaktif</option>
          </select>
        </label>
      </div>
      <div className="ba-type-flow__edit-timeline">
        <button type="button" className="ba-type-flow__add-step" aria-label="Tambah Step" title="Tambah Step" disabled={saving} onClick={addStep}>
          <Plus size={18} aria-hidden="true" />
        </button>
        <ol className="ba-type-flow__steps ba-type-flow__steps--editing">
          {steps.map((step, index) => (
            <li className="ba-type-flow__step" key={step.rowId}>
              <span className="ba-type-flow__number" aria-hidden="true">{index + 1}</span>
              <div className="ba-type-flow__step-info">
                <input
                  className="form-control form-control-sm"
                  aria-label={`Label step ${index + 1}`}
                  placeholder="Nama step"
                  maxLength={100}
                  required
                  disabled={saving}
                  value={step.label}
                  onChange={(event) => updateStep(index, { label: event.target.value })}
                />
                <select
                  className="form-select form-select-sm"
                  aria-label={`Peran step ${index + 1}`}
                  value={step.role}
                  disabled={saving || index === 0}
                  onChange={(event) => updateStep(index, { role: event.target.value })}
                >
                  <option value="creator">Creator</option>
                  <option value="verificator">Verifikator</option>
                </select>
                {getVerifierOrdinal(steps, index) && <span className="ba-type-flow__ordinal">{getVerifierOrdinal(steps, index)}</span>}
                <input
                  className="form-control form-control-sm"
                  aria-label={`Posisi step ${index + 1}`}
                  placeholder="Posisi (opsional)"
                  maxLength={100}
                  disabled={saving}
                  value={step.position ?? ""}
                  onChange={(event) => updateStep(index, { position: event.target.value })}
                />
                {index > 0 && (
                  <div className="ba-type-flow__edit-actions">
                    <button type="button" className="btn btn-sm btn-outline-secondary" aria-label={`Pindah step ${index + 1} ke kiri`} disabled={saving || index === 1} onClick={() => moveStep(index, -1)}><ArrowLeft size={14} aria-hidden="true" /></button>
                    <button type="button" className="btn btn-sm btn-outline-secondary" aria-label={`Pindah step ${index + 1} ke kanan`} disabled={saving || index === steps.length - 1} onClick={() => moveStep(index, 1)}><ArrowRight size={14} aria-hidden="true" /></button>
                    <button type="button" className="btn btn-sm btn-outline-danger" aria-label={`Hapus step ${index + 1}`} disabled={saving} onClick={() => setSteps((current) => current.filter((_, i) => i !== index))}><Trash2 size={14} aria-hidden="true" /></button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <p className="ba-type-flow__empty">Creator tetap di urutan pertama. Flow yang sudah digunakan mengikuti batasan perubahan sistem.</p>
      <div className="ba-type-flow__edit-footer">
        <button type="button" className="btn btn-sm btn-outline-secondary" disabled={saving} onClick={onCancel}>Batal</button>
        <button type="submit" className="btn btn-sm btn-primary" disabled={saving}>{saving ? "Menyimpan..." : "Simpan Flow"}</button>
      </div>
    </form>
  );
}
