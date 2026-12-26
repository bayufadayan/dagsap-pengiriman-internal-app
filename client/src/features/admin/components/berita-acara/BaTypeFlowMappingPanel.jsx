import { ArrowLeft, Check, LoaderCircle, Pencil, Plus, Star, Trash2, UsersRound, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createFilter } from "react-select";

import MySearchSelectField from "@/components/ui/MySearchSelectField";
import {
  createBaPicMapping,
  deleteBaPicMapping,
  getBaPicMapping,
  getBaPicMappings,
  setDefaultBaPicMapping,
  updateBaPicMapping,
} from "@/features/admin/api/berita-acara/adminBaPicMappingApi";
import { getBaUserRoles } from "@/features/admin/api/berita-acara/adminBaUserRoleApi";

import BaTypeDefaultConfirmation, { DefaultSelectionPreview } from "./BaTypeDefaultConfirmation";

const selectStyles = {
  menuPortal: (base) => {
    const width = Math.min(Math.max(base.width, 260), window.innerWidth - 16);
    return {
      ...base,
      width,
      left: Math.max(8, Math.min(base.left, window.innerWidth - width - 8)),
      zIndex: 1080,
    };
  },
};

const filterPicOptions = createFilter({
  ignoreAccents: true,
  ignoreCase: true,
  trim: true,
  stringify: (option) => option.label,
});

const mappingStatusLabels = { draft: "Draft", active: "Aktif", inactive: "Nonaktif" };

function MappingStatus({ status }) {
  return status ? (
    <span className={`ba-type-flow__status ba-type-flow__status--${status}`}>
      {mappingStatusLabels[status] ?? status}
    </span>
  ) : null;
}

function MappingPerson({ step, mapping, users }) {
  if (step.role === "creator") {
    return (
      <span className="ba-type-flow__mapping-creator">
        <UsersRound size={14} aria-hidden="true" />
        <span className="ba-type-flow__mapping-cell-text">Creators</span>
      </span>
    );
  }

  const assignment = mapping.steps?.find(
    (item) => String(item.ba_approval_flow_step_id) === String(step.id),
  );
  const user = users.find((entry) => String(entry.user_id) === String(assignment?.user_id))?.user;
  const name = user?.name ?? "PIC belum ditentukan";
  return <span className="ba-type-flow__mapping-cell-text" title={name}>{name}</span>;
}

function MappingTable({ mapping, steps, users, error, onRetry, editing, assignments, onChange, saving, menuPortalTarget }) {
  return (
    <div
      className="ba-type-flow__mapping-table-wrap scrollbar-thin-x"
      role={!error && steps.length ? "region" : undefined}
      aria-label={!error && steps.length ? `PIC untuk ${mapping.name}` : undefined}
      tabIndex={!error && steps.length ? 0 : undefined}
    >
      {error ? (
        <div className="ba-type-flow__mapping-message" role="alert">
          <p>{error}</p>
          <button type="button" className="ba-type-flow__mapping-retry" onClick={onRetry}>
            Coba lagi
          </button>
        </div>
      ) : !steps.length ? (
        <p className="ba-type-flow__mapping-message">Flow belum memiliki step.</p>
      ) : (
        <table className="ba-type-flow__mapping-table" aria-label={`PIC untuk ${mapping.name}`}>
          <thead>
            <tr>
              {steps.map((step) => (
                <th scope="col" key={step.id}>
                  <span className="ba-type-flow__mapping-cell-text" title={step.label}>{step.label}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {steps.map((step) => {
                if (step.role === "creator") {
                  return (
                    <td key={step.id}>
                      <MappingPerson step={step} mapping={mapping} users={users} />
                    </td>
                  );
                }
                if (editing && step.role === "verificator") {
                  const options = users
                    .filter((entry) => entry.role === step.role && entry.user?.is_active)
                    .map((entry) => ({
                      value: String(entry.user_id),
                      label: `${entry.user.name}${entry.user.employee_id ? ` (${entry.user.employee_id})` : ""}`,
                    }));
                  const selectedId = assignments[String(step.id)];
                  const selected = options.find((option) => option.value === selectedId);
                  return (
                    <td key={step.id} className="ba-type-flow__mapping-edit-cell">
                      <MySearchSelectField
                        label={`${step.sequence}. ${step.label}`}
                        showLabel={false}
                        options={options}
                        value={selected ?? (selectedId ? { value: selectedId, label: "PIC tidak tersedia" } : null)}
                        placeholder="Cari PIC"
                        isDisabled={saving}
                        isSearchable
                        filterOption={filterPicOptions}
                        menuPortalTarget={menuPortalTarget}
                        menuPosition="fixed"
                        menuPlacement="auto"
                        menuShouldScrollIntoView={false}
                        blurInputOnSelect={false}
                        styles={selectStyles}
                        onChange={(option) => onChange(String(step.id), option?.value ?? "")}
                      />
                    </td>
                  );
                }
                return (
                  <td key={step.id}>
                    <MappingPerson step={step} mapping={mapping} users={users} />
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      )}
    </div>
  );
}

function MappingPicSummary({ mapping, steps, users }) {
  const names = steps.map((step) => {
    if (step.role === "creator") return "Creator";
    const assignment = mapping.steps?.find(
      (item) => String(item.ba_approval_flow_step_id) === String(step.id),
    );
    return users.find((entry) => String(entry.user_id) === String(assignment?.user_id))?.user?.name
      ?? "Belum ditentukan";
  });
  return (
    <span className="ba-type-flow__mapping-summary" title={names.join(", ")}>
      <span className="ba-type-flow__mapping-cell-text">
        {names.slice(0, 3).map((name) => name.split(/\s+/)[0]).join(", ") || "—"}
      </span>
      {names.length > 3 && <span className="ba-type-flow__mapping-more">+{names.length - 3}</span>}
    </span>
  );
}

function OtherMappingsTable({
  mappings, steps, users, onAdd, addButtonRef, listRef, disabled, onRetry, onEdit, onDefault,
  onDelete, pendingDelete, deleting, deleteError, flowEditing, onCancelDelete, onConfirmDelete,
}) {
  return (
    <div ref={listRef} className="ba-type-flow__mapping-table-wrap scrollbar-thin-x" role="region" aria-label="Mapping lainnya" tabIndex={0}>
      <table className="ba-type-flow__mapping-list-table" aria-label="Daftar mapping lainnya">
        <thead>
          <tr>
            <th scope="col" className="ba-type-flow__mapping-number">No.</th>
            <th scope="col">Mapping</th>
            <th scope="col">PIC</th>
            <th scope="col">Status</th>
            <th scope="col">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {mappings.map((mapping, index) => pendingDelete?.id === mapping.id ? (
            <tr key={mapping.id} className="ba-type-flow__mapping-delete-row">
              <td colSpan={5}>
                <div className="ba-type-flow__mapping-delete-confirm">
                  <span>Yakin hapus <strong>{mapping.name}</strong>?</span>
                  <div className="ba-type-flow__mapping-delete-actions">
                    <button type="button" className="ba-type-flow__icon-button ba-type-flow__mapping-delete-control" aria-label="Batal hapus mapping" title="Batal" disabled={deleting} onClick={onCancelDelete} autoFocus>
                      <X size={15} aria-hidden="true" />
                    </button>
                    <button type="button" className="ba-type-flow__icon-button ba-type-flow__mapping-delete-control ba-type-flow__mapping-delete-submit" aria-label={deleting ? "Menghapus mapping" : "Konfirmasi hapus mapping"} title="Hapus" disabled={deleting || flowEditing} onClick={onConfirmDelete}>
                      {deleting ? <LoaderCircle className="ba-type-flow__mapping-delete-spinner" size={15} aria-hidden="true" /> : <Trash2 size={15} aria-hidden="true" />}
                    </button>
                  </div>
                </div>
                {deleteError && <p className="ba-type-flow__mapping-error" role="alert">{deleteError}</p>}
              </td>
            </tr>
          ) : (
            <tr key={mapping.id}>
              <td className="ba-type-flow__mapping-number">{index + 1}</td>
              <td>
                <div className="ba-type-flow__mapping-list-name">
                  <span className="ba-type-flow__mapping-cell-text" title={mapping.name}>{mapping.name}</span>
                  <span className="ba-type-flow__mapping-compact-status"><MappingStatus status={mapping.status} /></span>
                </div>
              </td>
              <td>{mapping.error ? (
                <button type="button" className="ba-type-flow__mapping-retry" onClick={onRetry}>Coba lagi</button>
              ) : <MappingPicSummary mapping={mapping} steps={steps} users={users} />}</td>
              <td><MappingStatus status={mapping.status} /></td>
              <td>
                <div className="ba-type-flow__mapping-list-actions">
                  <button type="button" className="ba-type-flow__edit-button" data-mapping-edit-id={mapping.id} aria-label={`Edit ${mapping.name}`} title="Edit mapping" disabled={disabled || Boolean(mapping.error)} onClick={(event) => onEdit(mapping, event)}>
                    <Pencil size={15} aria-hidden="true" />
                  </button>
                  <button type="button" className="ba-type-flow__default-action" aria-label={`Jadikan default ${mapping.name}`} title={mapping.status === "active" ? "Jadikan Default" : "Aktifkan mapping terlebih dahulu"} disabled={disabled || Boolean(mapping.error) || mapping.status !== "active"} onClick={(event) => onDefault(mapping, event)}>
                    <Star size={15} aria-hidden="true" />
                  </button>
                  <button type="button" className="ba-type-flow__mapping-delete-action" data-mapping-delete-id={mapping.id} aria-label={`Hapus ${mapping.name}`} title="Hapus mapping" disabled={disabled} onClick={() => onDelete(mapping)}>
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
          {!mappings.length && (
            <tr>
              <td colSpan={5} className="ba-type-flow__mapping-empty-cell">
                <EmptyMappingList onAdd={onAdd} buttonRef={addButtonRef} disabled={disabled} />
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function EmptyMappingList({ onAdd, buttonRef, disabled }) {
  return (
    <button ref={buttonRef} type="button" className="ba-type-flow__empty-list-button" disabled={disabled} onClick={onAdd}>
      <span className="ba-type-flow__empty-list-art" aria-hidden="true">
        <svg viewBox="0 0 128 88" focusable="false">
          <rect x="38" y="10" width="65" height="65" rx="9" transform="rotate(12 70 42)" fill="none" stroke="#a9c3df" strokeWidth="1.5" strokeDasharray="4 4" />
          <g transform="rotate(-9 58 41)">
            <rect x="25" y="10" width="65" height="65" rx="9" fill="#dceafb" />
            <rect x="25" y="7" width="65" height="65" rx="9" fill="#f4f8fd" stroke="#a9c3df" strokeWidth="1.5" />
            <circle cx="48" cy="30" r="6" fill="#dceafb" stroke="#5687bd" strokeWidth="1.6" />
            <path d="M37 45c1-7 5-10 11-10s10 3 11 10" fill="#dceafb" stroke="#5687bd" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M64 28h14M64 35h14M64 42h9" stroke="#5687bd" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        </svg>
        <span className="ba-type-flow__empty-list-plus"><Plus size={16} /></span>
      </span>
      <span>Tambah Mapping</span>
    </button>
  );
}

function MappingEditActions({ saving, onCancel, onSave }) {
  return (
    <div className="ba-type-flow__mapping-edit-actions">
      <button type="button" className="ba-type-flow__icon-button ba-type-flow__icon-button--cancel" aria-label="Batal edit mapping" title="Batal" disabled={saving} onClick={onCancel}>
        <X size={15} aria-hidden="true" />
      </button>
      <button type="button" className="ba-type-flow__icon-button ba-type-flow__icon-button--save" aria-label={saving ? "Menyimpan" : "Simpan mapping"} title="Simpan" disabled={saving} onClick={onSave}>
        <Check size={15} aria-hidden="true" />
      </button>
    </div>
  );
}

function MappingFormFields({ name, status, onNameChange, onStatusChange, disabled, isDefault }) {
  return (
    <div className="ba-type-flow__mapping-form-fields">
      <label className="ba-type-flow__mapping-name-field">
        <span>Nama Mapping</span>
        <input
          className="form-control form-control-sm"
          value={name}
          maxLength={100}
          disabled={disabled}
          placeholder="Nama mapping"
          autoFocus
          onChange={(event) => onNameChange(event.target.value)}
        />
      </label>
      <label className="ba-type-flow__mapping-name-field">
        <span>Status</span>
        <select
          className="form-select form-select-sm"
          value={status}
          disabled={disabled || isDefault}
          title={isDefault ? "Mapping Default harus Aktif" : undefined}
          onChange={(event) => onStatusChange(event.target.value)}
        >
          {Object.entries(mappingStatusLabels).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
    </div>
  );
}

export default function BaTypeFlowMappingPanel({ flow, inline = false, onClose, editing, flowEditing, onEditingChange, onBusyChange, onFlowActivated }) {
  const PanelTag = inline ? "section" : "aside";
  const [mappings, setMappings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [assignments, setAssignments] = useState({});
  const [mappingName, setMappingName] = useState("");
  const [mappingStatus, setMappingStatus] = useState("draft");
  const [creating, setCreating] = useState(false);
  const [editingOther, setEditingOther] = useState(null);
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [pendingMapping, setPendingMapping] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [defaultError, setDefaultError] = useState("");
  const [settingDefault, setSettingDefault] = useState(false);
  const [defaultClosing, setDefaultClosing] = useState(false);
  const [menuPortalTarget, setMenuPortalTarget] = useState(null);
  const panelRef = useRef(null);
  const defaultTriggerRef = useRef(null);
  const defaultTitleRef = useRef(null);
  const titleRef = useRef(null);
  const editButtonRef = useRef(null);
  const addButtonRef = useRef(null);
  const listRef = useRef(null);
  const steps = [...(flow.steps ?? [])].sort((a, b) => a.sequence - b.sequence);
  const defaultMapping = mappings.find((mapping) => mapping.is_default);
  const otherMappings = mappings.filter((mapping) => !mapping.is_default);
  const retry = () => setRefresh((value) => value + 1);
  const verifierSteps = steps.filter((step) => step.role === "verificator");

  function startEditing(event) {
    setEditingOther(null);
    setPendingMapping(null);
    setMenuPortalTarget(event.currentTarget.closest(".modal"));
    setCreating(false);
    setMappingName(defaultMapping.name ?? "");
    setMappingStatus(defaultMapping.status ?? "active");
    setAssignments(Object.fromEntries(
      (defaultMapping.steps ?? []).map((step) => [
        String(step.ba_approval_flow_step_id), String(step.user_id),
      ]),
    ));
    setSaveError("");
    setNotice("");
    onEditingChange(true);
  }

  function startCreating(event) {
    setEditingOther(null);
    setPendingMapping(null);
    setMenuPortalTarget(event.currentTarget.closest(".modal"));
    setCreating(true);
    setMappingName("");
    setMappingStatus("draft");
    setAssignments({});
    setSaveError("");
    setNotice("");
    onEditingChange(true);
  }

  function startEditingOther(mapping, event) {
    setMenuPortalTarget(event.currentTarget.closest(".modal"));
    setEditingOther(mapping);
    setCreating(false);
    setMappingName(mapping.name ?? "");
    setMappingStatus(mapping.status ?? "draft");
    setAssignments(Object.fromEntries(
      (mapping.steps ?? []).map((step) => [
        String(step.ba_approval_flow_step_id), String(step.user_id),
      ]),
    ));
    setSaveError("");
    setNotice("");
    onEditingChange(true);
  }

  function finishEditing() {
    const wasCreating = creating;
    const otherId = editingOther?.id;
    setCreating(false);
    setEditingOther(null);
    onEditingChange(false);
    setSaveError("");
    requestAnimationFrame(() => {
      const trigger = otherId
        ? listRef.current?.querySelector(`[data-mapping-edit-id="${otherId}"]`)
        : (wasCreating ? addButtonRef : editButtonRef).current;
      trigger?.focus({ preventScroll: true });
    });
  }

  async function saveMapping() {
    const name = mappingName.trim();
    if (!name) {
      setSaveError("Nama mapping wajib diisi.");
      return;
    }
    if (verifierSteps.some((step) => !assignments[String(step.id)])) {
      setSaveError("Pilih PIC untuk setiap step Verifikator.");
      return;
    }
    const targetMapping = editingOther ?? defaultMapping;
    const original = Object.fromEntries(
      (targetMapping?.steps ?? []).map((step) => [
        String(step.ba_approval_flow_step_id), String(step.user_id),
      ]),
    );
    const changed = verifierSteps.some((step) => assignments[String(step.id)] !== original[String(step.id)]);
    if (!creating && !changed && name === targetMapping.name && mappingStatus === targetMapping.status) {
      finishEditing();
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      const stepsPayload = verifierSteps.map((step) => ({
          ba_approval_flow_step_id: String(step.id),
          user_id: assignments[String(step.id)],
      }));
      if (creating) {
        const created = await createBaPicMapping({ ba_approval_flow_id: String(flow.id), name, status: mappingStatus, steps: stepsPayload });
        setMappings((current) => [...current, created]);
        setNotice("Mapping berhasil dibuat.");
      } else {
        const payload = {};
        if (name !== targetMapping.name) payload.name = name;
        if (mappingStatus !== targetMapping.status) payload.status = mappingStatus;
        if (changed) payload.steps = stepsPayload;
        const updated = await updateBaPicMapping(targetMapping.id, payload);
        setMappings((current) => current.map((mapping) =>
          String(mapping.id) === String(targetMapping.id) ? { ...mapping, ...updated } : mapping,
        ));
        setNotice(editingOther ? "Mapping berhasil disimpan." : "Default Mapping berhasil disimpan.");
      }
      finishEditing();
    } catch (requestError) {
      setSaveError(requestError.response?.data?.message ?? "Mapping gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDefault() {
    if (!pendingMapping || settingDefault || defaultClosing) return;
    setSettingDefault(true);
    setDefaultError("");
    try {
      const updated = await setDefaultBaPicMapping(pendingMapping.id);
      if (flow.is_default) onFlowActivated(flow.id);
      setMappings((current) => current.map((mapping) => {
        if (mapping.id === pendingMapping.id) return { ...mapping, ...updated, is_default: true };
        return mapping.is_default ? { ...mapping, is_default: false } : mapping;
      }));
      setDefaultClosing(true);
      setNotice("Default Mapping berhasil diganti.");
    } catch (requestError) {
      setDefaultError(requestError.response?.data?.message ?? "Default Mapping gagal diganti.");
    } finally {
      setSettingDefault(false);
    }
  }

  useLayoutEffect(() => {
    if (!pendingMapping) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = reducedMotion ? "instant" : "smooth";
    if (inline) panelRef.current?.scrollIntoView({ block: "start", behavior });
    else panelRef.current?.scrollTo({ top: 0, behavior });
  }, [pendingMapping, inline]);

  useEffect(() => {
    if (!defaultClosing) return undefined;
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 220;
    const timeout = window.setTimeout(() => {
      setPendingMapping(null);
      setDefaultError("");
      setDefaultClosing(false);
      onBusyChange(false);
      requestAnimationFrame(() => {
        const trigger = defaultTriggerRef.current;
        (trigger?.isConnected ? trigger : defaultTitleRef.current)?.focus({ preventScroll: true });
      });
    }, delay);
    return () => window.clearTimeout(timeout);
  }, [defaultClosing, onBusyChange]);

  async function confirmDelete() {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    onBusyChange(true);
    setDeleteError("");
    try {
      await deleteBaPicMapping(pendingDelete.id);
      setMappings((current) => current.filter((mapping) => mapping.id !== pendingDelete.id));
      setPendingDelete(null);
      setNotice("Mapping berhasil dihapus.");
      requestAnimationFrame(() => listRef.current?.focus({ preventScroll: true }));
    } catch (requestError) {
      setDeleteError(requestError.response?.data?.message ?? "Mapping gagal dihapus.");
    } finally {
      setDeleting(false);
      onBusyChange(false);
    }
  }

  useEffect(() => {
    if (!inline && window.matchMedia("(max-width: 800px)").matches) {
      titleRef.current?.focus({ preventScroll: true });
    }
  }, [inline]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError("");
      try {
        const options = { signal: controller.signal };
        const [items, roles] = await Promise.all([
          getBaPicMappings({ ...options, params: { flow_id: flow.id } }),
          getBaUserRoles(options),
        ]);
        const details = await Promise.all(items.map(async (mapping) => {
          try {
            const detail = await getBaPicMapping(mapping.id, options);
            return { ...mapping, steps: detail.steps };
          } catch (requestError) {
            return {
              ...mapping,
              error: requestError.response?.data?.message ?? "Detail mapping gagal dimuat.",
            };
          }
        }));
        if (controller.signal.aborted) return;
        setMappings(details);
        setUsers(roles);
      } catch (requestError) {
        if (!controller.signal.aborted) setError(requestError.response?.data?.message ?? "Mapping gagal dimuat.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [flow.id, flow.steps, refresh]);

  return (
    <PanelTag id={inline ? undefined : "ba-type-flow-mapping-panel"} ref={panelRef} className={`ba-type-flow__mapping-panel scrollbar-thin-y${inline ? " ba-type-flow__mapping-panel--inline" : ""}`} aria-label="Mapping Flow">
      <div className="ba-type-flow__mapping-header">
        <div className="ba-type-flow__mapping-heading">
          <span className="ba-type-flow__mapping-heading-icon"><UsersRound size={17} aria-hidden="true" /></span>
          <div><h3 ref={titleRef} tabIndex={-1}>Mapping</h3><p>{flow.name}</p></div>
        </div>
        {!inline && !editing && <button type="button" className="ba-type-flow__edit-button" aria-label="Tutup Mapping" disabled={Boolean(pendingMapping) || deleting} onClick={onClose}><X size={16} aria-hidden="true" /></button>}
      </div>
      {!inline && !editing && <button type="button" className="ba-type-flow__mapping-back" disabled={Boolean(pendingMapping) || deleting} onClick={onClose}><ArrowLeft size={15} aria-hidden="true" /> Kembali ke Flow</button>}
      {loading ? <p role="status">Memuat mapping...</p> : error ? (
        <div className="ba-type-flow__mapping-message" role="alert">
          <p>{error}</p>
          <button type="button" className="ba-type-flow__mapping-retry" onClick={retry}>Coba lagi</button>
        </div>
      ) : (
        <>
          {!creating && !editingOther && <section className={`ba-type-flow__mapping-section${editing ? " ba-type-flow__mapping-other-section" : ""}${flowEditing ? " ba-type-flow__section--locked" : ""}`} inert={flowEditing || undefined}>
            <div className={editing ? "ba-type-flow__section-heading" : "ba-type-flow__mapping-section-heading"}>
              <h4 ref={defaultTitleRef} tabIndex={-1}>Default Mapping</h4>
              {defaultMapping && !defaultMapping.error && (
                editing ? (
                  <MappingEditActions saving={saving} onCancel={finishEditing} onSave={saveMapping} />
                ) : (
                  <button ref={editButtonRef} type="button" className="ba-type-flow__edit-button" aria-label="Edit Default Mapping" title="Edit Default Mapping" disabled={flowEditing || Boolean(pendingMapping || pendingDelete)} onClick={startEditing}>
                    <Pencil size={15} aria-hidden="true" />
                  </button>
                )
              )}
            </div>
            <DefaultSelectionPreview
              closing={defaultClosing}
              confirmation={pendingMapping && (
                <BaTypeDefaultConfirmation
                  title="Jadikan mapping ini default?"
                  description={<>Mapping <strong>{pendingMapping.name}</strong> akan menjadi default untuk flow {flow.name}.</>}
                  sequenceText={`PIC: ${steps.map((step) => {
                    const assignment = pendingMapping.steps?.find(
                      (item) => String(item.ba_approval_flow_step_id) === String(step.id),
                    );
                    const user = users.find((entry) => String(entry.user_id) === String(assignment?.user_id))?.user;
                    return step.role === "creator" ? "Creator" : user?.name ?? "Belum ditentukan";
                  }).join(", ") || "—"}`}
                  saving={settingDefault}
                  closing={defaultClosing}
                  error={defaultError}
                  onCancel={() => setDefaultClosing(true)}
                  onConfirm={confirmDefault}
                />
              )}
            >
            {defaultMapping ? (
              <div className={editing ? "ba-type-flow__mapping-form-body" : "ba-type-flow__mapping-default-content"}>
                {editing ? (
                  <MappingFormFields name={mappingName} status={mappingStatus} onNameChange={setMappingName} onStatusChange={setMappingStatus} disabled={saving} isDefault={defaultMapping.is_default} />
                ) : <div className="ba-type-flow__mapping-name-status"><p className="ba-type-flow__mapping-name">{defaultMapping.name}</p><MappingStatus status={defaultMapping.status} /></div>}
                <MappingTable
                  mapping={defaultMapping}
                  steps={steps}
                  users={users}
                  error={defaultMapping.error}
                  onRetry={retry}
                  editing={editing}
                  assignments={assignments}
                  saving={saving}
                  menuPortalTarget={menuPortalTarget}
                  onChange={(stepId, userId) => setAssignments((current) => ({ ...current, [stepId]: userId }))}
                />
                {saveError && <p className="ba-type-flow__mapping-error" role="alert">{saveError}</p>}
              </div>
            ) : <p className="ba-type-flow__mapping-message">Belum ada mapping default.</p>}
            </DefaultSelectionPreview>
          </section>}
          {(!editing || creating || editingOther) && <section className={`ba-type-flow__mapping-section ba-type-flow__mapping-other-section${flowEditing ? " ba-type-flow__section--locked" : ""}`} inert={Boolean(pendingMapping || flowEditing)}>
            <div className="ba-type-flow__section-heading">
              <h4>{editingOther ? "Edit Mapping" : "Mapping Lainnya"}</h4>
              {creating || editingOther ? (
                <MappingEditActions saving={saving} onCancel={finishEditing} onSave={saveMapping} />
              ) : (
                <button ref={addButtonRef} type="button" className="ba-type-flow__create-link" disabled={flowEditing || editing || Boolean(pendingMapping || pendingDelete)} onClick={startCreating}>
                  <Plus size={14} aria-hidden="true" /> Buat mapping baru
                </button>
              )}
            </div>
            {creating || editingOther ? (
              <div className="ba-type-flow__mapping-form-body">
                <MappingFormFields name={mappingName} status={mappingStatus} onNameChange={setMappingName} onStatusChange={setMappingStatus} disabled={saving} isDefault={editingOther?.is_default} />
                <MappingTable
                  mapping={editingOther ?? { name: mappingName || "Mapping baru", steps: [] }}
                  steps={steps}
                  users={users}
                  editing
                  assignments={assignments}
                  saving={saving}
                  menuPortalTarget={menuPortalTarget}
                  onChange={(stepId, userId) => setAssignments((current) => ({ ...current, [stepId]: userId }))}
                />
                {saveError && <p className="ba-type-flow__mapping-error" role="alert">{saveError}</p>}
              </div>
            ) : (
              <OtherMappingsTable
                mappings={otherMappings}
                steps={steps}
                users={users}
                onAdd={startCreating}
                addButtonRef={addButtonRef}
                listRef={listRef}
                disabled={flowEditing || editing || Boolean(pendingMapping || pendingDelete)}
                onRetry={retry}
                onEdit={startEditingOther}
                onDefault={(mapping, event) => {
                  defaultTriggerRef.current = event.currentTarget;
                  setDefaultError("");
                  setNotice("");
                  setPendingMapping(mapping);
                  onBusyChange(true);
                }}
                onDelete={(mapping) => {
                  setDeleteError("");
                  setNotice("");
                  setPendingDelete(mapping);
                }}
                pendingDelete={pendingDelete}
                deleting={deleting}
                deleteError={deleteError}
                flowEditing={flowEditing}
                onCancelDelete={() => {
                  const id = pendingDelete.id;
                  setPendingDelete(null);
                  setDeleteError("");
                  requestAnimationFrame(() => listRef.current?.querySelector(`[data-mapping-delete-id="${id}"]`)?.focus({ preventScroll: true }));
                }}
                onConfirmDelete={confirmDelete}
              />
            )}
          </section>}
          {notice && !editing && <p className="ba-type-flow__mapping-success" role="status">{notice}</p>}
        </>
      )}
    </PanelTag>
  );
}
