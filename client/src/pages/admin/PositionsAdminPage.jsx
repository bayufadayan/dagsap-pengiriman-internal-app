import { useMemo, useState } from "react";
import { Form } from "react-bootstrap";
import { BriefcaseBusiness, PencilLine, Trash2 } from "lucide-react";

import AdminLayout from "@/layouts/AdminLayout";
import AdminGridPanel from "@/components/shared/data-grid/AdminGridPanel";
import {
  ActionButtons,
  ActiveBadge,
  ConfirmDialog,
  CreateButton,
  DataState,
  FieldErrorAlert,
  FilterCard,
  FormModal,
  PageHeader,
  SearchInput,
} from "@/components/features/admin/AdminSharedComponents";

import { useAdminDivisionsQuery, useAdminPositionsQuery } from "@/hooks/queries/useAdminQueries";
import { useCreateAdminPositionMutation, useDeleteAdminPositionMutation, useUpdateAdminPositionMutation } from "@/hooks/mutations/useAdminMutations";
import useAdminTableStore from "@/stores/adminTableStore";
import { ACTIVE_FILTER_OPTIONS, POSITION_LEVEL_OPTIONS, buildSelectOptions, formatDate, getListRows, normalizeIsActiveFilter } from "@/lib/utils/adminUtils";
import { getApiErrorMessage } from "@/lib/utils/apiError";

const EMPTY_FORM = {
  name: "",
  code: "",
  level: "",
  division_id: "",
  is_active: true,
};

function PositionFormModal({ show, mode, form, setForm, onHide, onSubmit, isSaving, error, divisions }) {
  return (
    <FormModal show={show} onHide={onHide} title={mode === "edit" ? "Edit Posisi" : "Tambah Posisi"} onSubmit={onSubmit} isSaving={isSaving}>
      <FieldErrorAlert message={error} />

      <div className="row g-3">
        <div className="col-12 col-md-6">
          <Form.Label className="small fw-semibold text-secondary">Nama Posisi</Form.Label>
          <Form.Control value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required />
        </div>
        <div className="col-12 col-md-6">
          <Form.Label className="small fw-semibold text-secondary">Kode Posisi</Form.Label>
          <Form.Control value={form.code} onChange={(event) => setForm((current) => ({ ...current, code: event.target.value.toUpperCase() }))} required />
        </div>
        <div className="col-12 col-md-6">
          <Form.Label className="small fw-semibold text-secondary">Divisi</Form.Label>
          <Form.Select value={form.division_id} onChange={(event) => setForm((current) => ({ ...current, division_id: event.target.value }))} required>
            <option value="">-- Pilih divisi --</option>
            {divisions.map((division) => (
              <option key={division.value} value={division.value}>
                {division.label}
              </option>
            ))}
          </Form.Select>
        </div>
        <div className="col-12 col-md-6">
          <Form.Label className="small fw-semibold text-secondary">Level</Form.Label>
          <Form.Select value={form.level} onChange={(event) => setForm((current) => ({ ...current, level: event.target.value }))}>
            {POSITION_LEVEL_OPTIONS.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </Form.Select>
        </div>
        <div className="col-12">
          <Form.Check
            type="switch"
            id="position-is-active"
            label="Posisi aktif"
            checked={form.is_active}
            onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.checked }))}
          />
        </div>
      </div>
    </FormModal>
  );
}

export default function PositionsAdminPage() {
  const filters = useAdminTableStore((state) => state.filters.positions);
  const setFilter = useAdminTableStore((state) => state.setFilter);

  const [form, setForm] = useState(EMPTY_FORM);
  const [modalMode, setModalMode] = useState(null);
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [localError, setLocalError] = useState("");

  const positionsQuery = useAdminPositionsQuery({
    q: filters.q,
    division_id: filters.division_id,
    is_active: normalizeIsActiveFilter(filters.is_active),
    page: filters.page,
    limit: filters.limit,
  });

  const divisionsQuery = useAdminDivisionsQuery({ page: 1, limit: 100, is_active: true });
  const rows = getListRows(positionsQuery.data, "rows");
  const divisionOptions = buildSelectOptions(getListRows(divisionsQuery.data, "rows"));

  const closeModal = () => {
    setModalMode(null);
    setSelectedPosition(null);
    setForm(EMPTY_FORM);
    setLocalError("");
  };

  const createMutation = useCreateAdminPositionMutation({
    onSuccess: closeModal,
    onError: (error) => setLocalError(getApiErrorMessage(error, "Gagal membuat posisi.")),
  });

  const updateMutation = useUpdateAdminPositionMutation({
    onSuccess: closeModal,
    onError: (error) => setLocalError(getApiErrorMessage(error, "Gagal memperbarui posisi.")),
  });

  const deleteMutation = useDeleteAdminPositionMutation({
    onSuccess: closeModal,
    onError: (error) => setLocalError(getApiErrorMessage(error, "Gagal menonaktifkan posisi.")),
  });

  function openCreateModal() {
    setForm(EMPTY_FORM);
    setSelectedPosition(null);
    setModalMode("create");
  }

  function openEditModal(position) {
    setSelectedPosition(position);
    setForm({
      name: position.name || "",
      code: position.code || "",
      level: position.level ? String(position.level) : "",
      division_id: position.division_id || position.division?.id || "",
      is_active: Boolean(position.is_active),
    });
    setModalMode("edit");
  }

  function handleSubmit(event) {
    event.preventDefault();

    const payload = {
      ...form,
      level: form.level ? Number(form.level) : null,
    };

    if (modalMode === "edit") {
      updateMutation.mutate({ positionId: selectedPosition.id, payload });
      return;
    }

    createMutation.mutate(payload);
  }

  const columnDefs = useMemo(
    () => [
      { field: "name", headerName: "Nama Posisi", minWidth: 240 },
      { field: "code", headerName: "Kode", minWidth: 130 },
      { headerName: "Divisi", minWidth: 220, valueGetter: (params) => params.data?.division?.name || "-" },
      { field: "level", headerName: "Level", minWidth: 110 },
      { field: "is_active", headerName: "Status", minWidth: 130, cellRenderer: (params) => <ActiveBadge value={params.value} /> },
      { field: "createdAt", headerName: "Dibuat", minWidth: 140, valueFormatter: (params) => formatDate(params.value) },
      {
        headerName: "Aksi",
        pinned: "right",
        minWidth: 170,
        sortable: false,
        filter: false,
        cellRenderer: (params) => (
          <ActionButtons>
            <button type="button" className="btn btn-sm btn-light border" onClick={() => openEditModal(params.data)}>
              <PencilLine size={15} className="me-1" />
              Edit
            </button>
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => { setSelectedPosition(params.data); setModalMode("delete"); }}>
              <Trash2 size={15} />
            </button>
          </ActionButtons>
        ),
      },
    ],
    [],
  );

  return (
    <AdminLayout title="Posisi">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <PageHeader
          title="Posisi"
          description="Kelola posisi jabatan berdasarkan divisi."
          icon={BriefcaseBusiness}
          breadcrumb={[{ label: "Posisi", active: true }]}
          action={<CreateButton onClick={openCreateModal}>Tambah Posisi</CreateButton>}
        />

        <FilterCard>
          <div className="row g-3">
            <div className="col-12 col-lg-5">
              <SearchInput value={filters.q} placeholder="Cari nama atau kode posisi..." onChange={(value) => setFilter("positions", { q: value, page: 1 })} />
            </div>
            <div className="col-12 col-lg-4">
              <Form.Select value={filters.division_id} onChange={(event) => setFilter("positions", { division_id: event.target.value, page: 1 })}>
                <option value="">Semua divisi</option>
                {divisionOptions.map((division) => (
                  <option key={division.value} value={division.value}>{division.label}</option>
                ))}
              </Form.Select>
            </div>
            <div className="col-12 col-lg-3">
              <Form.Select value={filters.is_active} onChange={(event) => setFilter("positions", { is_active: event.target.value, page: 1 })}>
                {ACTIVE_FILTER_OPTIONS.map((option) => (
                  <option key={option.label} value={option.value}>{option.label}</option>
                ))}
              </Form.Select>
            </div>
          </div>
        </FilterCard>

        <DataState isLoading={positionsQuery.isLoading} error={positionsQuery.error ? getApiErrorMessage(positionsQuery.error) : null} loadingText="Memuat posisi...">
          <AdminGridPanel title="Data Posisi" description={`${rows.length} posisi ditemukan`} rowData={rows} columnDefs={columnDefs} />
        </DataState>

        <PositionFormModal
          show={modalMode === "create" || modalMode === "edit"}
          mode={modalMode}
          form={form}
          setForm={setForm}
          onHide={closeModal}
          onSubmit={handleSubmit}
          isSaving={createMutation.isPending || updateMutation.isPending}
          error={localError}
          divisions={divisionOptions}
        />

        <ConfirmDialog
          show={modalMode === "delete"}
          title="Nonaktifkan Posisi"
          description={`Yakin ingin menonaktifkan ${selectedPosition?.name || "posisi ini"}?`}
          confirmLabel="Nonaktifkan"
          isLoading={deleteMutation.isPending}
          onCancel={closeModal}
          onConfirm={() => deleteMutation.mutate(selectedPosition?.id)}
        />
      </div>
    </AdminLayout>
  );
}
