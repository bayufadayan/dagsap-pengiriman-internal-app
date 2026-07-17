import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Button, Form, Modal } from "react-bootstrap";
import {
  FileSpreadsheet,
  Plus,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";

import AdminPageShell from "../components/AdminPageShell";
import AdminDataGrid, {
  AdminMetricCard,
  GhostButton,
  PrimaryButton,
  RoleBadges,
  RowActions,
  StatusBadge,
  formatDateTime,
  humanize,
} from "../components/AdminDataGrid";
import UserImportModal from "../components/UserImportModal";
import UserRolesModal from "../components/UserRolesModal";
import {
  createAdminUser,
  deleteAdminUser,
  getAllAdminUsers,
  getAdminLocations,
  getApiErrorMessage,
  unwrapRows,
  updateAdminUser,
} from "../api/adminApi";

const ROLE_OPTIONS = ["user", "driver", "pic", "super_admin"];

const EMPTY_FORM = {
  employee_id: "",
  name: "",
  email: "",
  password: "",
  role: "user",
  phone: "",
  position: "",
  default_location_id: "",
  is_active: true,
};

function normalizeUsersWithRoles(users) {
  return users.map((user) => ({
    ...user,
    roles: [
      ...new Set(
        [
          user.role,
          ...(Array.isArray(user.roles) ? user.roles : []),
          ...(Array.isArray(user.userRoles)
            ? user.userRoles.map((item) => item.role)
            : []),
        ].filter(Boolean),
      ),
    ],
  }));
}

export default function AdminUsersPage() {
  const [rows, setRows] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");
  const [modalError, setModalError] = useState("");
  const [success, setSuccess] = useState("");
  const [modalMode, setModalMode] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showRolesModal, setShowRolesModal] = useState(false);

  const locationNameById = useMemo(
    () =>
      new Map(
        locations.map((location) => [
          location.id,
          `${location.code || "-"} — ${location.name}`,
        ]),
      ),
    [locations],
  );

  const existingEmployeeIds = useMemo(
    () =>
      new Set(
        rows
          .map((row) => String(row.employee_id || "").toLowerCase())
          .filter(Boolean),
      ),
    [rows],
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const [usersResult, locationsResponse] = await Promise.all([
        getAllAdminUsers(),
        getAdminLocations({ is_active: true }),
      ]);

      const normalizedUsers = normalizeUsersWithRoles(usersResult.rows);

      setRows(normalizedUsers);
      setTotalUsers(
        usersResult.pagination?.totalData ?? normalizedUsers.length,
      );
      setLocations(unwrapRows(locationsResponse));
    } catch (error) {
      setPageError(getApiErrorMessage(error, "Gagal mengambil data user."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  function resetModalState() {
    setModalMode(null);
    setSelectedRow(null);
    setForm(EMPTY_FORM);
    setModalError("");
  }

  function openCreateModal() {
    setSelectedRow(null);
    setForm(EMPTY_FORM);
    setModalMode("create");
    setModalError("");
    setSuccess("");
  }

  function openEditModal(row) {
    setSelectedRow(row);
    setForm({
      employee_id: row.employee_id || "",
      name: row.name || "",
      email: row.email || "",
      password: "",
      role: row.role || "user",
      phone: row.phone || "",
      position: row.position || "",
      default_location_id:
        row.default_location_id || row.defaultLocation?.id || "",
      is_active: row.is_active !== false,
    });
    setModalMode("edit");
    setModalError("");
    setSuccess("");
  }

  function openDetailModal(row) {
    setSelectedRow(row);
    setModalMode("detail");
    setModalError("");
  }

  function openDeleteModal(row) {
    setSelectedRow(row);
    setModalMode("delete");
    setModalError("");
  }

  function openRolesModal(row) {
    setSelectedRow(row);
    setShowRolesModal(true);
    setModalError("");
  }

  function closeModal() {
    if (saving) return;
    resetModalState();
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function handleRowAction(label, row) {
    if (label === "Detail") openDetailModal(row);
    if (label === "Edit") openEditModal(row);
    if (label === "Roles") openRolesModal(row);
    if (label === "Hapus") openDeleteModal(row);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setModalError("");

    try {
      if (modalMode === "create") {
        await createAdminUser({
          employee_id: form.employee_id.trim(),
          name: form.name.trim(),
          email: form.email.trim() || undefined,
          password: form.password,
          role: form.role,
          phone: form.phone.trim() || undefined,
          position: form.position.trim() || undefined,
          default_location_id: form.default_location_id || undefined,
        });
        setSuccess("User berhasil dibuat.");
      }

      if (modalMode === "edit" && selectedRow) {
        await updateAdminUser(selectedRow.id, {
          employee_id: form.employee_id.trim() || null,
          name: form.name.trim(),
          email: form.email.trim() || null,
          role: form.role,
          phone: form.phone.trim() || null,
          position: form.position.trim() || null,
          default_location_id: form.default_location_id || null,
          is_active: Boolean(form.is_active),
        });
        setSuccess("User berhasil diperbarui.");
      }

      await loadData();
      resetModalState();
    } catch (error) {
      setModalError(getApiErrorMessage(error, "Gagal menyimpan data user."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!selectedRow) return;

    setSaving(true);
    setModalError("");

    try {
      await deleteAdminUser(selectedRow.id);
      await loadData();
      resetModalState();
      setSuccess("User berhasil dihapus.");
    } catch (error) {
      setModalError(getApiErrorMessage(error, "Gagal menghapus user."));
    } finally {
      setSaving(false);
    }
  }

  async function handleRolesSaved() {
    await loadData();
    setSuccess("Role user berhasil diperbarui.");
  }

  const columnDefs = useMemo(
    () => [
      {
        headerName: "Employee ID",
        field: "employee_id",
        pinned: "left",
        minWidth: 145,
        valueFormatter: (params) => params.value || "-",
      },
      { headerName: "Nama", field: "name", pinned: "left", minWidth: 190 },
      {
        headerName: "Email",
        field: "email",
        minWidth: 220,
        valueFormatter: (params) => params.value || "-",
      },
      {
        headerName: "Role",
        field: "roles",
        minWidth: 280,
        cellRenderer: (params) => (
          <RoleBadges
            roles={params.data?.roles}
            defaultRole={params.data?.role}
          />
        ),
        filterValueGetter: (params) =>
          params.data?.roles?.join(" ") || params.data?.role || "",
      },
      {
        headerName: "Telepon",
        field: "phone",
        minWidth: 150,
        valueFormatter: (params) => params.value || "-",
      },
      {
        headerName: "Posisi",
        field: "position",
        minWidth: 160,
        valueFormatter: (params) => params.value || "-",
      },
      {
        headerName: "Lokasi Default",
        field: "default_location_id",
        minWidth: 210,
        valueGetter: (params) =>
          params.data?.defaultLocation?.name ||
          locationNameById.get(params.data?.default_location_id) ||
          "-",
      },
      {
        headerName: "Status",
        field: "is_active",
        minWidth: 125,
        cellRenderer: (params) => (
          <StatusBadge
            value={params.value ? "active" : "inactive"}
            label={params.value ? "Aktif" : "Nonaktif"}
          />
        ),
      },
      {
        headerName: "Dibuat",
        field: "created_at",
        minWidth: 180,
        valueFormatter: (params) => formatDateTime(params.value),
      },
      {
        headerName: "Aksi",
        pinned: "right",
        minWidth: 325,
        sortable: false,
        filter: false,
        floatingFilter: false,
        cellRenderer: (params) => (
          <RowActions
            labels={["Detail", "Edit", "Roles", "Hapus"]}
            onAction={(label) => handleRowAction(label, params.data)}
          />
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locationNameById],
  );

  const activeUsers = rows.filter((item) => item.is_active !== false).length;
  const multiRoleUsers = rows.filter((item) => item.roles?.length > 1).length;

  return (
    <AdminPageShell
      title="Manajemen User"
      subtitle="Kelola akun, role default, multi-role, lokasi, dan status akses pengguna."
      actions={
        <div className="d-flex flex-wrap gap-2">
          <GhostButton
            icon={FileSpreadsheet}
            onClick={() => setShowImportModal(true)}
          >
            Import Excel
          </GhostButton>
          <PrimaryButton icon={Plus} onClick={openCreateModal}>
            Tambah User
          </PrimaryButton>
        </div>
      }
    >
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <AdminMetricCard
            icon={Users}
            label="Total Pengguna"
            value={totalUsers}
            helper="Semua akun terdaftar"
          />
        </div>
        <div className="col-12 col-md-4">
          <AdminMetricCard
            icon={UserCheck}
            label="Akun Aktif"
            value={activeUsers}
            helper="Bisa mengakses sistem"
            tone="primary"
          />
        </div>
        <div className="col-12 col-md-4">
          <AdminMetricCard
            icon={ShieldCheck}
            label="Multi Role"
            value={multiRoleUsers}
            helper="Memiliki lebih dari satu role"
          />
        </div>
      </div>

      {(pageError || success) && (
        <Alert
          variant={pageError ? "danger" : "success"}
          onClose={() => {
            setPageError("");
            setSuccess("");
          }}
          dismissible
        >
          {pageError || success}
        </Alert>
      )}

      <AdminDataGrid
        title="Data User"
        description="Kelola akun, role, lokasi default, dan status akses."
        rowData={rows}
        columnDefs={columnDefs}
        loading={loading}
        loadingLabel="Mengambil data user..."
        emptyLabel="Belum ada user yang terdaftar."
        onRefresh={loadData}
        fileName="admin-users.csv"
      />

      <Modal
        show={["create", "edit"].includes(modalMode)}
        onHide={closeModal}
        size="lg"
        centered
        scrollable
        backdrop={saving ? "static" : true}
      >
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton={!saving}>
            <Modal.Title className="header-font fw-bold">
              {modalMode === "create" ? "Tambah User" : "Edit User"}
            </Modal.Title>
          </Modal.Header>

          <Modal.Body>
            {modalError && <Alert variant="danger">{modalError}</Alert>}

            <div className="row g-3">
              <div className="col-12 col-md-6">
                <Form.Label>ID Pegawai</Form.Label>
                <Form.Control
                  name="employee_id"
                  value={form.employee_id}
                  onChange={handleChange}
                  required={modalMode === "create"}
                  placeholder="EMP-0001"
                />
              </div>

              <div className="col-12 col-md-6">
                <Form.Label>Nama</Form.Label>
                <Form.Control
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  minLength={3}
                  placeholder="Nama lengkap"
                />
              </div>

              <div className="col-12 col-md-6">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="nama@dagsap.co.id"
                />
              </div>

              {modalMode === "create" && (
                <div className="col-12 col-md-6">
                  <Form.Label>Password Awal</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                    placeholder="Minimal 6 karakter"
                  />
                </div>
              )}

              <div className="col-12 col-md-6">
                <Form.Label>Role Default</Form.Label>
                <Form.Select
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                >
                  {ROLE_OPTIONS.map((role) => (
                    <option key={role} value={role}>
                      {humanize(role)}
                    </option>
                  ))}
                </Form.Select>
                {modalMode === "edit" && (
                  <Form.Text className="text-muted">
                    Role tambahan dikelola melalui tombol Roles pada tabel.
                  </Form.Text>
                )}
              </div>

              <div className="col-12 col-md-6">
                <Form.Label>Telepon</Form.Label>
                <Form.Control
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="08xxxxxxxxxx"
                />
              </div>

              <div className="col-12 col-md-6">
                <Form.Label>Posisi</Form.Label>
                <Form.Control
                  name="position"
                  value={form.position}
                  onChange={handleChange}
                  placeholder="Staff Gudang"
                />
              </div>

              <div className="col-12 col-md-6">
                <Form.Label>Lokasi Default</Form.Label>
                <Form.Select
                  name="default_location_id"
                  value={form.default_location_id}
                  onChange={handleChange}
                >
                  <option value="">Tidak ada lokasi default</option>
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.code} — {location.name}
                    </option>
                  ))}
                </Form.Select>
              </div>

              {modalMode === "edit" && (
                <div className="col-12">
                  <Form.Check
                    type="switch"
                    name="is_active"
                    checked={form.is_active}
                    onChange={handleChange}
                    label="Akun aktif dan dapat mengakses sistem"
                  />
                </div>
              )}
            </div>
          </Modal.Body>

          <Modal.Footer>
            <Button variant="light" onClick={closeModal} disabled={saving}>
              Batal
            </Button>
            <Button
              type="submit"
              disabled={saving}
              style={{
                backgroundColor: "var(--airmail-mid)",
                borderColor: "var(--airmail-mid)",
              }}
            >
              {saving ? "Menyimpan..." : "Simpan"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal
        show={modalMode === "detail"}
        onHide={closeModal}
        centered
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title className="header-font fw-bold">Detail User</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedRow && (
            <div className="row g-3">
              {[
                ["ID Pegawai", selectedRow.employee_id],
                ["Nama", selectedRow.name],
                ["Email", selectedRow.email],
                ["Role Default", humanize(selectedRow.role)],
                ["Seluruh Role", selectedRow.roles?.map(humanize).join(", ")],
                ["Telepon", selectedRow.phone],
                ["Posisi", selectedRow.position],
                [
                  "Lokasi Default",
                  selectedRow.defaultLocation?.name ||
                    locationNameById.get(selectedRow.default_location_id),
                ],
                [
                  "Status",
                  selectedRow.is_active !== false ? "Aktif" : "Nonaktif",
                ],
                ["Dibuat", formatDateTime(selectedRow.created_at)],
                ["Diperbarui", formatDateTime(selectedRow.updated_at)],
              ].map(([label, value]) => (
                <div className="col-12 col-md-6" key={label}>
                  <div className="small text-muted">{label}</div>
                  <div
                    className="fw-semibold"
                    style={{ color: "var(--airmail-ink)" }}
                  >
                    {value || "-"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Modal.Body>
      </Modal>

      <Modal
        show={modalMode === "delete"}
        onHide={closeModal}
        centered
        backdrop={saving ? "static" : true}
      >
        <Modal.Header closeButton={!saving}>
          <Modal.Title className="header-font fw-bold">Hapus User?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {modalError && <Alert variant="danger">{modalError}</Alert>}
          <p className="mb-0">
            Data <strong>{selectedRow?.name}</strong> akan dihapus permanen.
            Backend dapat menolak penghapusan apabila akun masih terhubung ke
            data operasional.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" onClick={closeModal} disabled={saving}>
            Batal
          </Button>
          <Button variant="danger" onClick={handleDelete} disabled={saving}>
            {saving ? "Menghapus..." : "Ya, Hapus"}
          </Button>
        </Modal.Footer>
      </Modal>

      <UserRolesModal
        show={showRolesModal}
        user={selectedRow}
        onClose={() => {
          if (!saving) {
            setShowRolesModal(false);
            setSelectedRow(null);
          }
        }}
        onSaved={handleRolesSaved}
      />

      <UserImportModal
        show={showImportModal}
        onClose={() => setShowImportModal(false)}
        locations={locations}
        existingEmployeeIds={existingEmployeeIds}
        onImportDone={loadData}
      />
    </AdminPageShell>
  );
}
