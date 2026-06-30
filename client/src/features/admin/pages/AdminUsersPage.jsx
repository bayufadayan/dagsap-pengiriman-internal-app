import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Button, Form, Modal } from "react-bootstrap";
import { FileSpreadsheet, Plus, ShieldCheck, UserCheck, Users } from "lucide-react";

import axiosInstance from "@/lib/api/axiosInstance";
import AdminPageShell from "../components/AdminPageShell";
import AdminDataGrid, {
  AdminMetricCard,
  GhostButton,
  PrimaryButton,
  RowActions,
  StatusBadge,
  formatDateTime,
  humanize,
} from "../components/AdminDataGrid";
import UserImportModal from "../components/UserImportModal";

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
};

function normalizeRows(response) {
  const data = response?.data?.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.rows)) return data.rows;
  return [];
}

function getErrorMessage(error, fallback = "Terjadi kesalahan. Silakan coba lagi.") {
  return error?.response?.data?.message || error?.message || fallback;
}

export default function AdminUsersPage() {
  const [rows, setRows] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [modalMode, setModalMode] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showImportModal, setShowImportModal] = useState(false);

  const locationNameById = useMemo(() => {
    const map = new Map();
    locations.forEach((location) => map.set(location.id, `${location.code || "-"} — ${location.name}`));
    return map;
  }, [locations]);

  const existingEmployeeIds = useMemo(
    () => new Set(rows.map((row) => String(row.employee_id || "").toLowerCase()).filter(Boolean)),
    [rows],
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [usersResponse, locationsResponse] = await Promise.all([
        axiosInstance.get("/users", { params: { page: 1, limit: 100 } }),
        axiosInstance.get("/locations", { params: { page: 1, limit: 100, is_active: true } }),
      ]);

      setRows(normalizeRows(usersResponse));
      setLocations(normalizeRows(locationsResponse));
    } catch (err) {
      setError(getErrorMessage(err, "Gagal mengambil data user."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  function openCreateModal() {
    setSelectedRow(null);
    setForm(EMPTY_FORM);
    setModalMode("create");
    setError("");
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
      default_location_id: row.default_location_id || "",
    });
    setModalMode("edit");
    setError("");
    setSuccess("");
  }

  function openDetailModal(row) {
    setSelectedRow(row);
    setModalMode("detail");
    setError("");
    setSuccess("");
  }

  function openDeleteModal(row) {
    setSelectedRow(row);
    setModalMode("delete");
    setError("");
    setSuccess("");
  }

  function closeModal() {
    if (saving) return;
    setModalMode(null);
    setSelectedRow(null);
    setForm(EMPTY_FORM);
  }

  function handleRowAction(label, row) {
    if (label === "Detail") openDetailModal(row);
    if (label === "Edit") openEditModal(row);
    if (label === "Hapus") openDeleteModal(row);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (modalMode === "create") {
        await axiosInstance.post("/auth/register", {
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
        await axiosInstance.patch(`/users/${selectedRow.id}`, {
          employee_id: form.employee_id.trim() || undefined,
          name: form.name.trim() || undefined,
          email: form.email.trim() || undefined,
          role: form.role || undefined,
          phone: form.phone.trim() || undefined,
          default_location_id: form.default_location_id || undefined,
        });
        setSuccess("User berhasil diperbarui.");
      }

      await loadData();
      setModalMode(null);
    } catch (err) {
      setError(getErrorMessage(err, "Gagal menyimpan data user."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!selectedRow) return;
    setSaving(true);
    setError("");

    try {
      await axiosInstance.delete(`/users/${selectedRow.id}`);
      await loadData();
      setModalMode(null);
      setSuccess("User berhasil dihapus.");
    } catch (err) {
      setError(getErrorMessage(err, "Gagal menghapus user."));
    } finally {
      setSaving(false);
    }
  }

  const columnDefs = useMemo(
    () => [
      {
        headerName: "Employee ID",
        field: "employee_id",
        pinned: "left",
        minWidth: 145,
        valueFormatter: (p) => p.value || "-",
      },
      { headerName: "Nama", field: "name", pinned: "left", minWidth: 190 },
      { headerName: "Email", field: "email", minWidth: 220, valueFormatter: (p) => p.value || "-" },
      {
        headerName: "Role",
        field: "role",
        minWidth: 140,
        cellRenderer: (p) => <StatusBadge value={p.value} />,
      },
      { headerName: "Telepon", field: "phone", minWidth: 150, valueFormatter: (p) => p.value || "-" },
      { headerName: "Posisi", field: "position", minWidth: 160, valueFormatter: (p) => p.value || "-" },
      {
        headerName: "Lokasi Default",
        field: "default_location_id",
        minWidth: 210,
        valueGetter: (p) =>
          p.data?.defaultLocation?.name || locationNameById.get(p.data?.default_location_id) || "-",
      },
      {
        headerName: "Status",
        field: "is_active",
        minWidth: 130,
        cellRenderer: (p) => (
          <StatusBadge value={p.value ? "active" : "inactive"} label={p.value ? "Aktif" : "Nonaktif"} />
        ),
      },
      {
        headerName: "Dibuat",
        field: "created_at",
        minWidth: 180,
        valueFormatter: (p) => formatDateTime(p.value),
      },
      {
        headerName: "Aksi",
        pinned: "right",
        minWidth: 200,
        sortable: false,
        filter: false,
        floatingFilter: false,
        cellRenderer: (params) => (
          <RowActions onAction={(label) => handleRowAction(label, params.data)} />
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locationNameById],
  );

  const activeUsers = rows.filter((item) => item.is_active !== false).length;
  const adminUsers = rows.filter((item) => ["pic", "super_admin"].includes(item.role)).length;

  return (
    <AdminPageShell
      title="Manajemen User"
      subtitle="Kelola user, driver, PIC, dan super admin dari endpoint users/auth backend."
      actions={
        <div className="d-flex flex-wrap gap-2">
          <GhostButton icon={FileSpreadsheet} onClick={() => setShowImportModal(true)}>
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
          <AdminMetricCard icon={Users} label="Total Pengguna" value={rows.length} helper="Semua akun terdaftar" />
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
          <AdminMetricCard icon={ShieldCheck} label="PIC/Admin" value={adminUsers} helper="Role operasional pengelola" />
        </div>
      </div>

      {(error || success) && (
        <Alert
          variant={error ? "danger" : "success"}
          onClose={() => {
            setError("");
            setSuccess("");
          }}
          dismissible
        >
          {error || success}
        </Alert>
      )}

      <AdminDataGrid
        title="Data User"
        description="Kelola seluruh akun sistem, role, lokasi default, dan status akses."
        rowData={rows}
        columnDefs={columnDefs}
        loading={loading}
        loadingLabel="Mengambil data user..."
        emptyLabel="Belum ada user yang terdaftar."
        onRefresh={loadData}
        fileName="admin-users.csv"
      />

      {/* Modal Create / Edit */}
      <Modal show={["create", "edit"].includes(modalMode)} onHide={closeModal} size="lg" centered scrollable>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton={!saving}>
            <Modal.Title className="header-font fw-bold" style={{ color: "var(--airmail-ink)" }}>
              {modalMode === "create" ? "Tambah User" : "Edit User"}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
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
                <Form.Control name="name" value={form.name} onChange={handleChange} required placeholder="Nama lengkap" />
              </div>
              <div className="col-12 col-md-6">
                <Form.Label>Email</Form.Label>
                <Form.Control type="email" name="email" value={form.email} onChange={handleChange} placeholder="nama@dagsap.co.id" />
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
                <Form.Label>Role</Form.Label>
                <Form.Select name="role" value={form.role} onChange={handleChange}>
                  {ROLE_OPTIONS.map((role) => (
                    <option key={role} value={role}>
                      {humanize(role)}
                    </option>
                  ))}
                </Form.Select>
              </div>
              <div className="col-12 col-md-6">
                <Form.Label>Telepon</Form.Label>
                <Form.Control name="phone" value={form.phone} onChange={handleChange} placeholder="08xxxxxxxxxx" />
              </div>
              {modalMode === "create" && (
                <div className="col-12 col-md-6">
                  <Form.Label>Posisi</Form.Label>
                  <Form.Control name="position" value={form.position} onChange={handleChange} placeholder="Staff Gudang" />
                </div>
              )}
              <div className="col-12 col-md-6">
                <Form.Label>Lokasi Default</Form.Label>
                <Form.Select name="default_location_id" value={form.default_location_id} onChange={handleChange}>
                  <option value="">Pilih lokasi</option>
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.code} — {location.name}
                    </option>
                  ))}
                </Form.Select>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={closeModal} disabled={saving}>
              Batal
            </Button>
            <Button
              type="submit"
              disabled={saving}
              style={{ backgroundColor: "var(--airmail-mid)", borderColor: "var(--airmail-mid)" }}
            >
              {saving ? "Menyimpan..." : "Simpan"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Modal Detail */}
      <Modal show={modalMode === "detail"} onHide={closeModal} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="header-font fw-bold">Detail User</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedRow && (
            <div className="row g-3">
              {[
                "employee_id",
                "name",
                "email",
                "role",
                "phone",
                "position",
                "default_location_id",
                "is_active",
                "created_at",
                "updated_at",
              ].map((key) => (
                <div className="col-12 col-md-6" key={key}>
                  <div className="small text-muted">{humanize(key)}</div>
                  <div className="fw-semibold" style={{ color: "var(--airmail-ink)" }}>
                    {key === "default_location_id"
                      ? selectedRow.defaultLocation?.name || locationNameById.get(selectedRow[key]) || "-"
                      : key.includes("_at")
                        ? formatDateTime(selectedRow[key])
                        : key === "is_active"
                          ? selectedRow[key]
                            ? "Aktif"
                            : "Nonaktif"
                          : String(selectedRow[key] ?? "-")}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Modal.Body>
      </Modal>

      {/* Modal Delete */}
      <Modal show={modalMode === "delete"} onHide={closeModal} centered>
        <Modal.Header closeButton={!saving}>
          <Modal.Title className="header-font fw-bold">Hapus User?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <p className="mb-0">
            Data <strong>{selectedRow?.name}</strong> akan dihapus permanen dari backend. Pastikan
            tidak sedang dipakai pada data operasional.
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