import { useMemo, useState } from "react";
import { Form } from "react-bootstrap";
import { Building2, PencilLine, Trash2 } from "lucide-react";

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

import { useAdminDivisionsQuery } from "@/hooks/queries/useAdminQueries";
import { useCreateAdminDivisionMutation, useDeleteAdminDivisionMutation, useUpdateAdminDivisionMutation } from "@/hooks/mutations/useAdminMutations";
import useAdminTableStore from "@/stores/adminTableStore";
import { ACTIVE_FILTER_OPTIONS, formatDate, getListRows, normalizeIsActiveFilter } from "@/lib/utils/adminUtils";
import { getApiErrorMessage } from "@/lib/utils/apiError";

const EMPTY_FORM = { name: "", code: "", is_active: true };

function DivisionFormModal({ show, mode, form, setForm, onHide, onSubmit, isSaving, error }) {
  return (
    <FormModal show={show} onHide={onHide} title={mode === "edit" ? "Edit Divisi" : "Tambah Divisi"} onSubmit={onSubmit} isSaving={isSaving}>
      <FieldErrorAlert message={error} />

      <div className="row g-3">
        <div className="col-12 col-md-6">
          <Form.Label className="small fw-semibold text-secondary">Nama Divisi</Form.Label>
          <Form.Control value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required />
        </div>
        <div className="col-12 col-md-6">
          <Form.Label className="small fw-semibold text-secondary">Kode Divisi</Form.Label>
          <Form.Control value={form.code} onChange={(event) => setForm((current) => ({ ...current, code: event.target.value.toUpperCase() }))} required />
        </div>
        <div className="col-12">
          <Form.Check
            type="switch"
            id="division-is-active"
            label="Divisi aktif"
            checked={form.is_active}
            onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.checked }))}
          />
        </div>
      </div>
    </FormModal>
  );
}

export default function DivisionsAdminPage() {
  const filters = useAdminTableStore((state) => state.filters.divisions);
  const setFilter = useAdminTableStore((state) => state.setFilter);

  const [form, setForm] = useState(EMPTY_FORM);
  const [modalMode, setModalMode] = useState(null);
  const [selectedDivision, setSelectedDivision] = useState(null);
  const [localError, setLocalError] = useState("");

  const divisionsQuery = useAdminDivisionsQuery({
    q: filters.q,
    is_active: normalizeIsActiveFilter(filters.is_active),
    page: filters.page,
    limit: filters.limit,
  });

  const rows = getListRows(divisionsQuery.data, "rows");

  const closeModal = () => {
    setModalMode(null);
    setSelectedDivision(null);
    setForm(EMPTY_FORM);
    setLocalError("");
  };

  const createMutation = useCreateAdminDivisionMutation({
    onSuccess: closeModal,
    onError: (error) => setLocalError(getApiErrorMessage(error, "Gagal membuat divisi.")),
  });

  const updateMutation = useUpdateAdminDivisionMutation({
    onSuccess: closeModal,
    onError: (error) => setLocalError(getApiErrorMessage(error, "Gagal memperbarui divisi.")),
  });

  const deleteMutation = useDeleteAdminDivisionMutation({
    onSuccess: closeModal,
    onError: (error) => setLocalError(getApiErrorMessage(error, "Gagal menonaktifkan divisi.")),
  });

  function openCreateModal() {
    setForm(EMPTY_FORM);
    setSelectedDivision(null);
    setModalMode("create");
  }

  function openEditModal(division) {
    setSelectedDivision(division);
    setForm({ name: division.name || "", code: division.code || "", is_active: Boolean(division.is_active) });
    setModalMode("edit");
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (modalMode === "edit") {
      updateMutation.mutate({ divisionId: selectedDivision.id, payload: form });
      return;
    }

    createMutation.mutate(form);
  }

  const columnDefs = useMemo(
    () => [
      { field: "name", headerName: "Nama Divisi", minWidth: 240 },
      { field: "code", headerName: "Kode", minWidth: 130 },
      { headerName: "Jumlah Posisi", minWidth: 150, valueGetter: (params) => params.data?.positions?.length ?? 0 },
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
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => { setSelectedDivision(params.data); setModalMode("delete"); }}>
              <Trash2 size={15} />
            </button>
          </ActionButtons>
        ),
      },
    ],
    [],
  );

  return (
    <AdminLayout title="Divisi">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <PageHeader
          title="Divisi"
          description="Kelola struktur divisi untuk data posisi dan pengguna."
          icon={Building2}
          breadcrumb={[{ label: "Divisi", active: true }]}
          action={<CreateButton onClick={openCreateModal}>Tambah Divisi</CreateButton>}
        />

        <FilterCard>
          <div className="row g-3">
            <div className="col-12 col-lg-8">
              <SearchInput value={filters.q} placeholder="Cari nama atau kode divisi..." onChange={(value) => setFilter("divisions", { q: value, page: 1 })} />
            </div>
            <div className="col-12 col-lg-4">
              <Form.Select value={filters.is_active} onChange={(event) => setFilter("divisions", { is_active: event.target.value, page: 1 })}>
                {ACTIVE_FILTER_OPTIONS.map((option) => (
                  <option key={option.label} value={option.value}>{option.label}</option>
                ))}
              </Form.Select>
            </div>
          </div>
        </FilterCard>

        <DataState isLoading={divisionsQuery.isLoading} error={divisionsQuery.error ? getApiErrorMessage(divisionsQuery.error) : null} loadingText="Memuat divisi...">
          <AdminGridPanel title="Data Divisi" description={`${rows.length} divisi ditemukan`} rowData={rows} columnDefs={columnDefs} />
        </DataState>

        <DivisionFormModal
          show={modalMode === "create" || modalMode === "edit"}
          mode={modalMode}
          form={form}
          setForm={setForm}
          onHide={closeModal}
          onSubmit={handleSubmit}
          isSaving={createMutation.isPending || updateMutation.isPending}
          error={localError}
        />

        <ConfirmDialog
          show={modalMode === "delete"}
          title="Nonaktifkan Divisi"
          description={`Yakin ingin menonaktifkan ${selectedDivision?.name || "divisi ini"}?`}
          confirmLabel="Nonaktifkan"
          isLoading={deleteMutation.isPending}
          onCancel={closeModal}
          onConfirm={() => deleteMutation.mutate(selectedDivision?.id)}
        />
      </div>
    </AdminLayout>
  );
}
