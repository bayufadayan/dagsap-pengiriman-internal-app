import { useMemo, useState } from "react";
import { Form } from "react-bootstrap";
import { PencilLine, Trash2, Users } from "lucide-react";

import AdminLayout from "@/layouts/AdminLayout";
import AdminGridPanel from "@/components/shared/data-grid/AdminGridPanel";
import {
  ActionButtons,
  ConfirmDialog,
  CreateButton,
  DataState,
  FieldErrorAlert,
  FilterCard,
  FormModal,
  PageHeader,
  StatusBadge,
} from "@/components/features/admin/AdminSharedComponents";

import { useAdminLocationsQuery, useAdminPositionsQuery, useAdminUsersQuery } from "@/hooks/queries/useAdminQueries";
import { useCreateAdminUserMutation, useDeleteAdminUserMutation, useUpdateAdminUserMutation } from "@/hooks/mutations/useAdminMutations";
import useAdminTableStore from "@/stores/adminTableStore";

import { ROLE_OPTIONS, buildSelectOptions, formatDate, formatDefaultLocation, formatUserPosition, getListRows } from "@/lib/utils/adminUtils";
import { getApiErrorMessage } from "@/lib/utils/apiError";

const EMPTY_FORM = {
  employee_id: "",
  fullname: "",
  email: "",
  phone: "",
  password: "",
  role: "USER",
  position_id: "",
  default_location_id: "",
};

function UserFormModal({ show, mode, form, setForm, onHide, onSubmit, isSaving, error, positions, locations }) {
  const isEdit = mode === "edit";

  return (
    <FormModal
      show={show}
      onHide={onHide}
      title={isEdit ? "Edit Pengguna" : "Tambah Pengguna"}
      onSubmit={onSubmit}
      isSaving={isSaving}
    >
      <FieldErrorAlert message={error} />

      <div className="row g-3">
        <div className="col-12 col-md-6">
          <Form.Label className="small fw-semibold text-secondary">ID Pegawai</Form.Label>
          <Form.Control
            value={form.employee_id}
            onChange={(event) => setForm((current) => ({ ...current, employee_id: event.target.value }))}
            placeholder="Misal: EMP001"
            disabled={isEdit}
            required={!isEdit}
          />
          {isEdit && <div className="small text-secondary mt-1">Backend saat ini belum menyediakan update employee_id.</div>}
        </div>

        <div className="col-12 col-md-6">
          <Form.Label className="small fw-semibold text-secondary">Nama Lengkap</Form.Label>
          <Form.Control
            value={form.fullname}
            onChange={(event) => setForm((current) => ({ ...current, fullname: event.target.value }))}
            placeholder="Nama lengkap"
            required
          />
        </div>

        <div className="col-12 col-md-6">
          <Form.Label className="small fw-semibold text-secondary">Email</Form.Label>
          <Form.Control
            type="email"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
            placeholder="email@company.com"
            disabled={isEdit}
            required={!isEdit}
          />
        </div>

        <div className="col-12 col-md-6">
          <Form.Label className="small fw-semibold text-secondary">Telepon</Form.Label>
          <Form.Control
            value={form.phone}
            onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
            placeholder="08xxxxxxxxxx"
            required
          />
        </div>

        <div className="col-12 col-md-6">
          <Form.Label className="small fw-semibold text-secondary">Role</Form.Label>
          <Form.Select value={form.role} onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}>
            {ROLE_OPTIONS.filter((option) => option.value).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Form.Select>
        </div>

        {!isEdit && (
          <div className="col-12 col-md-6">
            <Form.Label className="small fw-semibold text-secondary">Password Awal</Form.Label>
            <Form.Control
              type="password"
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              placeholder="Minimal 6 karakter"
              required
            />
          </div>
        )}

        {!isEdit && (
          <>
            <div className="col-12 col-md-6">
              <Form.Label className="small fw-semibold text-secondary">Posisi</Form.Label>
              <Form.Select
                value={form.position_id}
                onChange={(event) => setForm((current) => ({ ...current, position_id: event.target.value }))}
              >
                <option value="">-- Opsional --</option>
                {positions.map((position) => (
                  <option key={position.value} value={position.value}>
                    {position.label}
                  </option>
                ))}
              </Form.Select>
            </div>

            <div className="col-12 col-md-6">
              <Form.Label className="small fw-semibold text-secondary">Lokasi Default</Form.Label>
              <Form.Select
                value={form.default_location_id}
                onChange={(event) => setForm((current) => ({ ...current, default_location_id: event.target.value }))}
              >
                <option value="">-- Opsional --</option>
                {locations.map((location) => (
                  <option key={location.value} value={location.value}>
                    {location.label}
                  </option>
                ))}
              </Form.Select>
            </div>
          </>
        )}
      </div>
    </FormModal>
  );
}

export default function UsersAdminPage() {
  const filters = useAdminTableStore((state) => state.filters.users);
  const setFilter = useAdminTableStore((state) => state.setFilter);

  const [form, setForm] = useState(EMPTY_FORM);
  const [modalMode, setModalMode] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [localError, setLocalError] = useState("");

  const usersQuery = useAdminUsersQuery({ role: filters.role });
  const positionsQuery = useAdminPositionsQuery({ page: 1, limit: 100, is_active: true });
  const locationsQuery = useAdminLocationsQuery({ page: 1, limit: 100, is_active: true });

  const rows = getListRows(usersQuery.data, "users");
  const positionOptions = buildSelectOptions(getListRows(positionsQuery.data, "rows"));
  const locationOptions = buildSelectOptions(getListRows(locationsQuery.data, "rows"));

  const closeModal = () => {
    setModalMode(null);
    setSelectedUser(null);
    setForm(EMPTY_FORM);
    setLocalError("");
  };

  const createMutation = useCreateAdminUserMutation({
    onSuccess: closeModal,
    onError: (error) => setLocalError(getApiErrorMessage(error, "Gagal membuat pengguna.")),
  });

  const updateMutation = useUpdateAdminUserMutation({
    onSuccess: closeModal,
    onError: (error) => setLocalError(getApiErrorMessage(error, "Gagal memperbarui pengguna.")),
  });

  const deleteMutation = useDeleteAdminUserMutation({
    onSuccess: closeModal,
    onError: (error) => setLocalError(getApiErrorMessage(error, "Gagal menghapus pengguna.")),
  });

  function openCreateModal() {
    setForm(EMPTY_FORM);
    setSelectedUser(null);
    setModalMode("create");
  }

  function openEditModal(user) {
    setSelectedUser(user);
    setForm({
      employee_id: user.employee_id || "",
      fullname: user.fullname || "",
      email: user.email || "",
      phone: user.phone || "",
      password: "",
      role: user.role || "USER",
      position_id: user.position_id || "",
      default_location_id: user.default_location_id || "",
    });
    setModalMode("edit");
  }

  function handleSubmit(event) {
    event.preventDefault();
    setLocalError("");

    if (modalMode === "edit") {
      updateMutation.mutate({ userId: selectedUser.id, payload: form });
      return;
    }

    createMutation.mutate(form);
  }

  const columnDefs = useMemo(
    () => [
      { field: "employee_id", headerName: "ID Pegawai", minWidth: 140 },
      { field: "fullname", headerName: "Nama", minWidth: 220 },
      { field: "email", headerName: "Email", minWidth: 220 },
      { field: "phone", headerName: "Telepon", minWidth: 150 },
      { field: "role", headerName: "Role", minWidth: 130, cellRenderer: (params) => <StatusBadge status={params.value} /> },
      { headerName: "Posisi", minWidth: 220, valueGetter: (params) => formatUserPosition(params.data) },
      { headerName: "Lokasi", minWidth: 220, valueGetter: (params) => formatDefaultLocation(params.data) },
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
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={() => {
                setSelectedUser(params.data);
                setModalMode("delete");
              }}
            >
              <Trash2 size={15} />
            </button>
          </ActionButtons>
        ),
      },
    ],
    [],
  );

  return (
    <AdminLayout title="Pengguna">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <PageHeader
          title="Manajemen Pengguna"
          description="Kelola akun admin, user, dan driver internal perusahaan."
          icon={Users}
          breadcrumb={[{ label: "Pengguna", active: true }]}
          action={<CreateButton onClick={openCreateModal}>Tambah Pengguna</CreateButton>}
        />

        <FilterCard>
          <div className="row g-3">
            <div className="col-12 col-lg-4">
              <Form.Select value={filters.role} onChange={(event) => setFilter("users", { role: event.target.value })}>
                {ROLE_OPTIONS.map((option) => (
                  <option key={option.label} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Form.Select>
            </div>
          </div>
        </FilterCard>

        <DataState
          isLoading={usersQuery.isLoading}
          error={usersQuery.error ? getApiErrorMessage(usersQuery.error) : null}
          loadingText="Memuat data pengguna..."
        >
          <AdminGridPanel title="Data Pengguna" description={`${rows.length} pengguna terdaftar`} rowData={rows} columnDefs={columnDefs} />
        </DataState>

        <UserFormModal
          show={modalMode === "create" || modalMode === "edit"}
          mode={modalMode}
          form={form}
          setForm={setForm}
          onHide={closeModal}
          onSubmit={handleSubmit}
          isSaving={createMutation.isPending || updateMutation.isPending}
          error={localError}
          positions={positionOptions}
          locations={locationOptions}
        />

        <ConfirmDialog
          show={modalMode === "delete"}
          title="Hapus Pengguna"
          description={`Yakin ingin menghapus ${selectedUser?.fullname || "pengguna ini"}?`}
          confirmLabel="Hapus"
          isLoading={deleteMutation.isPending}
          onCancel={closeModal}
          onConfirm={() => deleteMutation.mutate(selectedUser?.id)}
        />
      </div>
    </AdminLayout>
  );
}
