import AdminLayout from "@/layouts/AdminLayout";
import AdminGridPanel from "@/components/shared/data-grid/AdminGridPanel";
import {
  createUserApi,
  deleteUserByIdApi,
  getAllUsersApi,
  updateUserByIdApi,
} from "@/api/userService";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Breadcrumb, Modal, Form, Spinner } from "react-bootstrap";
import { Plus, Users, PencilLine, Trash2, RefreshCcw } from "lucide-react";

const ROLE_OPTIONS = ["ADMIN", "DRIVER", "USER"];

const ROLE_STYLE_MAP = {
  ADMIN: "bg-danger-subtle text-danger",
  DRIVER: "bg-warning-subtle text-warning-emphasis",
  USER: "bg-primary-subtle text-primary",
};

const initialForm = {
  fullname: "",
  email: "",
  phone: "",
  password: "",
  role: "USER",
};

function formatDate(value) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function UserFormModal({ show, mode, form, setForm, onClose, onSubmit, isSaving }) {
  return (
    <Modal show={show} onHide={onClose} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>{mode === "edit" ? "Edit Pengguna" : "Tambah Pengguna"}</Modal.Title>
      </Modal.Header>
      <Form onSubmit={onSubmit}>
        <Modal.Body>
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <Form.Label className="small fw-semibold text-secondary">Nama Lengkap</Form.Label>
              <Form.Control
                value={form.fullname}
                onChange={(e) => setForm((current) => ({ ...current, fullname: e.target.value }))}
                placeholder="Nama lengkap"
                required
              />
            </div>
            <div className="col-12 col-md-6">
              <Form.Label className="small fw-semibold text-secondary">Telepon</Form.Label>
              <Form.Control
                value={form.phone}
                onChange={(e) => setForm((current) => ({ ...current, phone: e.target.value }))}
                placeholder="Nomor telepon"
              />
            </div>
            <div className="col-12 col-md-6">
              <Form.Label className="small fw-semibold text-secondary">Email</Form.Label>
              <Form.Control
                type="email"
                value={form.email}
                onChange={(e) => setForm((current) => ({ ...current, email: e.target.value }))}
                placeholder="Email akun"
                required={mode === "create"}
                disabled={mode === "edit"}
              />
            </div>
            <div className="col-12 col-md-6">
              <Form.Label className="small fw-semibold text-secondary">Role</Form.Label>
              <Form.Select
                value={form.role}
                onChange={(e) => setForm((current) => ({ ...current, role: e.target.value }))}
              >
                {ROLE_OPTIONS.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </Form.Select>
            </div>
            {mode === "create" && (
              <div className="col-12">
                <Form.Label className="small fw-semibold text-secondary">Password</Form.Label>
                <Form.Control
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm((current) => ({ ...current, password: e.target.value }))}
                  placeholder="Password awal"
                  required
                />
              </div>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-light" onClick={onClose} disabled={isSaving}>
            Batal
          </button>
          <button type="submit" className="btn btn-primary fw-bold" disabled={isSaving}>
            {isSaving ? "Menyimpan..." : "Simpan"}
          </button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default function UsersAdminPage() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [modalMode, setModalMode] = useState(null);
  const [editingUserId, setEditingUserId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const fetchUsers = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await getAllUsersApi();
      setUsers(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengambil data pengguna.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const openCreateModal = () => {
    setEditingUserId(null);
    setForm(initialForm);
    setModalMode("create");
  };

  const openEditModal = (user) => {
    setEditingUserId(user.id);
    setForm({
      fullname: user.fullname || "",
      email: user.email || "",
      phone: user.phone || "",
      password: "",
      role: user.role || "USER",
    });
    setModalMode("edit");
  };

  const closeModal = () => {
    if (!isSaving) {
      setModalMode(null);
      setEditingUserId(null);
      setForm(initialForm);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setIsSaving(true);
      setError(null);

      if (modalMode === "create") {
        await createUserApi(form);
      } else if (editingUserId) {
        await updateUserByIdApi(editingUserId, {
          fullname: form.fullname,
          phone: form.phone,
          role: form.role,
        });
      }

      closeModal();
      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menyimpan data pengguna.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (user) => {
    const confirmed = window.confirm(`Hapus pengguna ${user.fullname}?`);
    if (!confirmed) return;

    try {
      setError(null);
      await deleteUserByIdApi(user.id);
      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menghapus pengguna.");
    }
  };

  const columnDefs = useMemo(
    () => [
      { field: "fullname", headerName: "Nama Lengkap", minWidth: 220 },
      { field: "email", headerName: "Email", minWidth: 240 },
      { field: "phone", headerName: "Telepon", minWidth: 160 },
      {
        field: "role",
        headerName: "Role Akses",
        minWidth: 150,
        cellRenderer: (params) => {
          const roleClass = ROLE_STYLE_MAP[params.value] || "bg-secondary-subtle text-secondary";
          return (
            <span className={`badge rounded-pill px-3 py-2 ${roleClass}`}>{params.value}</span>
          );
        },
      },
      {
        field: "createdAt",
        headerName: "Terdaftar",
        minWidth: 150,
        valueFormatter: (params) => formatDate(params.value),
      },
      {
        headerName: "Aksi",
        minWidth: 180,
        sortable: false,
        filter: false,
        cellRenderer: (params) => (
          <div className="d-flex gap-2 flex-wrap">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm rounded-pill px-3"
              onClick={() => openEditModal(params.data)}
            >
              <PencilLine size={14} className="me-1" /> Edit
            </button>
            <button
              type="button"
              className="btn btn-outline-danger btn-sm rounded-pill px-3"
              onClick={() => handleDelete(params.data)}
            >
              <Trash2 size={14} className="me-1" /> Hapus
            </button>
          </div>
        ),
      },
    ],
    [handleDelete],
  );

  const defaultColDef = useMemo(
    () => ({ flex: 1, sortable: true, filter: true, resizable: true }),
    [],
  );

  return (
    <AdminLayout title="Manajemen Pengguna">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <div>
          <Breadcrumb className="mb-3">
            <Breadcrumb.Item href="/admin">Admin</Breadcrumb.Item>
            <Breadcrumb.Item active>Pengguna</Breadcrumb.Item>
          </Breadcrumb>
          <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-4 bg-primary-subtle text-primary"
                style={{ width: 48, height: 48 }}
              >
                <Users size={24} />
              </div>
              <div>
                <h1 className="fs-5 fw-bold mb-0 text-dark">Data Pengguna</h1>
                <div className="text-secondary small">Kelola data user, admin, dan driver.</div>
              </div>
            </div>

            <div className="d-flex gap-2 flex-wrap">
              <button className="btn btn-outline-secondary rounded-pill px-4" onClick={fetchUsers}>
                <RefreshCcw size={16} className="me-2" /> Refresh
              </button>
              <button
                className="btn btn-primary fw-bold rounded-pill px-4"
                onClick={openCreateModal}
              >
                <Plus size={16} className="me-2" /> Tambah Baru
              </button>
            </div>
          </div>
        </div>

        {error && (
          <Alert variant="danger" className="mb-0 rounded-3">
            {error}
          </Alert>
        )}

        {isLoading ? (
          <div className="card border-0 shadow-sm rounded-4 p-5 text-center">
            <Spinner animation="border" role="status" className="mx-auto mb-3" />
            <div className="fw-semibold text-secondary">Memuat data pengguna...</div>
          </div>
        ) : (
          <AdminGridPanel rowData={users} columnDefs={columnDefs} defaultColDef={defaultColDef} />
        )}

        <UserFormModal
          show={modalMode !== null}
          mode={modalMode || "create"}
          form={form}
          setForm={setForm}
          onClose={closeModal}
          onSubmit={handleSubmit}
          isSaving={isSaving}
        />
      </div>
    </AdminLayout>
  );
}
