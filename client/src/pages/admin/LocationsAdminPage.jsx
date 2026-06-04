import { useMemo, useState } from "react";
import { Form } from "react-bootstrap";
import { MapPin, PencilLine, Trash2 } from "lucide-react";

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

import { useAdminLocationsQuery } from "@/hooks/queries/useAdminQueries";
import { useCreateAdminLocationMutation, useDeleteAdminLocationMutation, useUpdateAdminLocationMutation } from "@/hooks/mutations/useAdminMutations";
import useAdminTableStore from "@/stores/adminTableStore";
import { ACTIVE_FILTER_OPTIONS, formatDate, getListRows, normalizeIsActiveFilter } from "@/lib/utils/adminUtils";
import { getApiErrorMessage } from "@/lib/utils/apiError";

const EMPTY_FORM = {
  name: "",
  code: "",
  address: "",
  building: "",
  floor: "",
  room: "",
  department: "",
  notes: "",
  is_active: true,
};

function LocationFormModal({ show, mode, form, setForm, onHide, onSubmit, isSaving, error }) {
  return (
    <FormModal show={show} onHide={onHide} title={mode === "edit" ? "Edit Lokasi" : "Tambah Lokasi"} onSubmit={onSubmit} isSaving={isSaving}>
      <FieldErrorAlert message={error} />

      <div className="row g-3">
        <div className="col-12 col-md-6">
          <Form.Label className="small fw-semibold text-secondary">Nama Lokasi</Form.Label>
          <Form.Control value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required />
        </div>
        <div className="col-12 col-md-6">
          <Form.Label className="small fw-semibold text-secondary">Kode</Form.Label>
          <Form.Control value={form.code} onChange={(event) => setForm((current) => ({ ...current, code: event.target.value.toUpperCase() }))} required />
        </div>
        <div className="col-12">
          <Form.Label className="small fw-semibold text-secondary">Alamat</Form.Label>
          <Form.Control as="textarea" rows={3} value={form.address} onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))} required />
        </div>
        <div className="col-12 col-md-3">
          <Form.Label className="small fw-semibold text-secondary">Gedung</Form.Label>
          <Form.Control value={form.building} onChange={(event) => setForm((current) => ({ ...current, building: event.target.value }))} />
        </div>
        <div className="col-12 col-md-3">
          <Form.Label className="small fw-semibold text-secondary">Lantai</Form.Label>
          <Form.Control value={form.floor} onChange={(event) => setForm((current) => ({ ...current, floor: event.target.value }))} />
        </div>
        <div className="col-12 col-md-3">
          <Form.Label className="small fw-semibold text-secondary">Ruangan</Form.Label>
          <Form.Control value={form.room} onChange={(event) => setForm((current) => ({ ...current, room: event.target.value }))} />
        </div>
        <div className="col-12 col-md-3">
          <Form.Label className="small fw-semibold text-secondary">Departemen</Form.Label>
          <Form.Control value={form.department} onChange={(event) => setForm((current) => ({ ...current, department: event.target.value }))} />
        </div>
        <div className="col-12">
          <Form.Check
            type="switch"
            id="location-is-active"
            label="Lokasi aktif"
            checked={form.is_active}
            onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.checked }))}
          />
        </div>
      </div>
    </FormModal>
  );
}

export default function LocationsAdminPage() {
  const filters = useAdminTableStore((state) => state.filters.locations);
  const setFilter = useAdminTableStore((state) => state.setFilter);

  const [form, setForm] = useState(EMPTY_FORM);
  const [modalMode, setModalMode] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [localError, setLocalError] = useState("");

  const locationsQuery = useAdminLocationsQuery({
    q: filters.q,
    is_active: normalizeIsActiveFilter(filters.is_active),
    page: filters.page,
    limit: filters.limit,
  });

  const rows = getListRows(locationsQuery.data, "rows");

  const closeModal = () => {
    setModalMode(null);
    setSelectedLocation(null);
    setForm(EMPTY_FORM);
    setLocalError("");
  };

  const createMutation = useCreateAdminLocationMutation({
    onSuccess: closeModal,
    onError: (error) => setLocalError(getApiErrorMessage(error, "Gagal membuat lokasi.")),
  });

  const updateMutation = useUpdateAdminLocationMutation({
    onSuccess: closeModal,
    onError: (error) => setLocalError(getApiErrorMessage(error, "Gagal memperbarui lokasi.")),
  });

  const deleteMutation = useDeleteAdminLocationMutation({
    onSuccess: closeModal,
    onError: (error) => setLocalError(getApiErrorMessage(error, "Gagal menonaktifkan lokasi.")),
  });

  function openCreateModal() {
    setForm(EMPTY_FORM);
    setSelectedLocation(null);
    setModalMode("create");
  }

  function openEditModal(location) {
    setSelectedLocation(location);
    setForm({
      name: location.name || "",
      code: location.code || "",
      address: location.address || "",
      building: location.building || "",
      floor: location.floor || "",
      room: location.room || "",
      department: location.department || "",
      notes: location.notes || "",
      is_active: Boolean(location.is_active),
    });
    setModalMode("edit");
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (modalMode === "edit") {
      updateMutation.mutate({ locationId: selectedLocation.id, payload: form });
      return;
    }

    createMutation.mutate(form);
  }

  const columnDefs = useMemo(
    () => [
      { field: "name", headerName: "Nama Lokasi", minWidth: 220 },
      { field: "code", headerName: "Kode", minWidth: 120 },
      { field: "address", headerName: "Alamat", minWidth: 280 },
      { field: "building", headerName: "Gedung", minWidth: 150 },
      { field: "floor", headerName: "Lantai", minWidth: 100 },
      { field: "room", headerName: "Ruangan", minWidth: 140 },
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
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => { setSelectedLocation(params.data); setModalMode("delete"); }}>
              <Trash2 size={15} />
            </button>
          </ActionButtons>
        ),
      },
    ],
    [],
  );

  return (
    <AdminLayout title="Lokasi Kantor">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <PageHeader
          title="Lokasi Kantor"
          description="Kelola data lokasi internal untuk rute pengiriman."
          icon={MapPin}
          breadcrumb={[{ label: "Lokasi Kantor", active: true }]}
          action={<CreateButton onClick={openCreateModal}>Tambah Lokasi</CreateButton>}
        />

        <FilterCard>
          <div className="row g-3">
            <div className="col-12 col-lg-8">
              <SearchInput value={filters.q} placeholder="Cari nama, kode, alamat..." onChange={(value) => setFilter("locations", { q: value, page: 1 })} />
            </div>
            <div className="col-12 col-lg-4">
              <Form.Select value={filters.is_active} onChange={(event) => setFilter("locations", { is_active: event.target.value, page: 1 })}>
                {ACTIVE_FILTER_OPTIONS.map((option) => (
                  <option key={option.label} value={option.value}>{option.label}</option>
                ))}
              </Form.Select>
            </div>
          </div>
        </FilterCard>

        <DataState isLoading={locationsQuery.isLoading} error={locationsQuery.error ? getApiErrorMessage(locationsQuery.error) : null} loadingText="Memuat lokasi...">
          <AdminGridPanel title="Data Lokasi" description={`${rows.length} lokasi ditemukan`} rowData={rows} columnDefs={columnDefs} />
        </DataState>

        <LocationFormModal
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
          title="Nonaktifkan Lokasi"
          description={`Yakin ingin menonaktifkan ${selectedLocation?.name || "lokasi ini"}?`}
          confirmLabel="Nonaktifkan"
          isLoading={deleteMutation.isPending}
          onCancel={closeModal}
          onConfirm={() => deleteMutation.mutate(selectedLocation?.id)}
        />
      </div>
    </AdminLayout>
  );
}
