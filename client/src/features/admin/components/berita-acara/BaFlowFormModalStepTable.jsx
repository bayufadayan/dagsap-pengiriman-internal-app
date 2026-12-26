import "./BaFlowFormModalStepTable.css";

import { GripVertical, Info, ListChecks } from "lucide-react";
import { useRef } from "react";

export default function BaFlowFormModalStepTable({ steps, setSteps, isSaving, status }) {
  const draggedStepIndex = useRef(null);

  function handleAddStep() {
    const newStep = {
      rowId: crypto.randomUUID(),
      label: "",
      role: "verificator",
      position: "",
    };

    setSteps((current) => [...current, newStep]);
  }

  function handleUpdateStep(index, field, value) {
    setSteps((current) =>
      current.map((step, stepIndex) =>
        stepIndex === index ? { ...step, [field]: value } : step,
      ),
    );
  }

  function handleRemoveStep(index) {
    if (index === 0) {
      return;
    }

    setSteps((current) => current.filter((step, stepIndex) => stepIndex !== index));
  }

  function moveStep(from, to) {
    // Creator harus tetap berada di urutan pertama.
    if (from < 1 || to < 1 || from === to) {
      return;
    }

    if (from >= steps.length || to >= steps.length) {
      return;
    }

    setSteps((current) => {
      const updatedSteps = [...current];
      const [movedStep] = updatedSteps.splice(from, 1);
      updatedSteps.splice(to, 0, movedStep);
      return updatedSteps;
    });
  }

  function handleDragStart(event, index) {
    draggedStepIndex.current = index;

    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(index));
  }

  function handleDragOver(event, index) {
    if (index > 0 && draggedStepIndex.current !== null) {
      event.preventDefault();
    }
  }

  function handleDrop(event, index) {
    event.preventDefault();

    const from = draggedStepIndex.current;

    if (from !== null && !isSaving) {
      moveStep(from, index);
    }

    draggedStepIndex.current = null;
  }

  function handleDragEnd() {
    draggedStepIndex.current = null;
  }

  return (
    <div>
      <div className="ba-flow-steps__heading">
        <div className="ba-flow-steps__heading-content">
          <span className="ba-flow-steps__heading-icon"><ListChecks size={18} aria-hidden="true" /></span>
          <div>
            <h3>Urutan Step</h3>
            <p>Geser atau gunakan tombol panah untuk mengubah urutan.</p>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          disabled={isSaving}
          onClick={handleAddStep}
        >
          Tambah Step
        </button>
      </div>

      <div className="ba-flow-steps__hint">
        <Info size={16} aria-hidden="true" />
        <p>Creator di urutan pertama. Step berikutnya Verifikator. Flow Aktif memerlukan minimal satu Verifikator.</p>
      </div>

      <div className="table-responsive ba-flow-steps__table-wrap">
        <table className="table align-middle ba-flow-steps__table">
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
            {steps.map((step, index) => {
              const stepNumber = index + 1;
              const isFirstStep = index === 0;
              const isLastStep = index === steps.length - 1;

              return (
                <tr
                  key={step.rowId}
                  onDragOver={(event) => handleDragOver(event, index)}
                  onDrop={(event) => handleDrop(event, index)}
                >
                  <td>
                    <div className="ba-flow-steps__order">
                      {!isFirstStep && (
                        <span
                          className="ba-flow-steps__drag"
                          draggable={!isSaving}
                          title="Geser untuk mengubah urutan"
                          aria-hidden="true"
                          onDragStart={(event) => handleDragStart(event, index)}
                          onDragEnd={handleDragEnd}
                        >
                          <GripVertical size={16} />
                        </span>
                      )}

                      {stepNumber}
                    </div>
                  </td>

                  <td>
                    <input
                      className="form-control"
                      aria-label={`Label step ${stepNumber}`}
                      required
                      maxLength={100}
                      placeholder={isFirstStep ? "Contoh: Pembuat BA" : "Contoh: Verifikator"}
                      value={step.label}
                      disabled={isSaving}
                      onChange={(event) => handleUpdateStep(index, "label", event.target.value)}
                    />
                  </td>

                  <td>
                    {step.role === (isFirstStep ? "creator" : "verificator") ? (
                      <span className="badge text-bg-light border text-dark">{isFirstStep ? "Creator" : "Verifikator"}</span>
                    ) : (
                      <select
                        className="form-select"
                        aria-label={`Perbaiki role step ${stepNumber}`}
                        value={step.role}
                        disabled={isSaving}
                        onChange={(event) => handleUpdateStep(index, "role", event.target.value)}
                      >
                        <option value={step.role} disabled>{step.role === "creator" ? "Creator" : "Verifikator"}</option>
                        <option value={isFirstStep ? "creator" : "verificator"}>{isFirstStep ? "Creator" : "Verifikator"}</option>
                      </select>
                    )}
                  </td>

                  <td>
                    <input
                      className="form-control"
                      aria-label={`Posisi step ${stepNumber}`}
                      maxLength={100}
                      placeholder="Contoh: Manager Finance"
                      value={step.position ?? ""}
                      disabled={isSaving}
                      onChange={(event) => handleUpdateStep(index, "position", event.target.value)}
                    />
                  </td>

                  <td>
                    <div className="d-flex gap-1">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        aria-label={`Naikkan step ${stepNumber}`}
                        disabled={isSaving || isFirstStep || index === 1}
                        onClick={() => moveStep(index, index - 1)}
                      >
                        ↑
                      </button>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        aria-label={`Turunkan step ${stepNumber}`}
                        disabled={isSaving || isFirstStep || isLastStep}
                        onClick={() => moveStep(index, index + 1)}
                      >
                        ↓
                      </button>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        disabled={isSaving || isFirstStep || (status === "active" && steps.length <= 2)}
                        onClick={() => handleRemoveStep(index)}
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

