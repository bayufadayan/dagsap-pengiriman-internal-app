import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Button, Form, Modal } from "react-bootstrap";
import { Building2, Factory, MapPin, Plus } from "lucide-react";

import axiosInstance from "@/lib/api/axiosInstance";
import AdminPageShell from "../components/AdminPageShell";
import AdminDataGrid, {
  AdminMetricCard,
  PrimaryButton,
  RowActions,
  StatusBadge,
  formatDateTime,
  humanize,
} from "../components/AdminDataGrid";

const LOCATION_TYPES = ["office", "factory", "other"];

const EMPTY_FORM = {
  name: "",
  code: "",
  type: "office",
  address: "",
  phone: "",
  is_active: true,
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

export default function AdminLocationsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [modalMode, setModalMode] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axiosInstance.get("/locations", { params: { page: 1, limit: 100 } });
      setRows(normalizeRows(response));
    } catch (err) {
      setError(getErrorMessage(err, "Gagal mengambil data lokasi."));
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
      name: row.name || "",
      code: row.code || "",
      type: row.type || "office",
      address: row.address || "",
      phone: row.phone || "",
      is_active: row.is_active !== false,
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
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      name: form.name.trim(),
      code: form.code.trim() || undefined,
      type: form.type,
      address: form.address.trim() || undefined,
      phone: form.phone.trim() || undefined,
      is_active: Boolean(form.is_active),
    };

    try {
      if (modalMode === "create") {
        await axiosInstance.post("/locations", payload);
        setSuccess("Lokasi berhasil dibuat.");
      }
      if (modalMode === "edit" && selectedRow) {
        await axiosInstance.patch(`/locations/${selectedRow.id}`, payload);
        setSuccess("Lokasi berhasil diperbarui.");
      }
      await loadData();
      setModalMode(null);
    } catch (err) {
      setError(getErrorMessage(err, "Gagal menyimpan data lokasi."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!selectedRow) return;
    setSaving(true);
    setError("");
    try {
      await axiosInstance.delete(`/locations/${selectedRow.id}`);
      await loadData();
      setModalMode(null);
      setSuccess("Lokasi berhasil dinonaktifkan.");
    } catch (err) {
      setError(getErrorMessage(err, "Gagal menonaktifkan lokasi."));
    } finally {
      setSaving(false);
    }
  }

  const columnDefs = useMemo(
    () => [
      { headerName: "Kode", field: "code", pinned: "left", minWidth: 140 },
      { headerName: "Nama Lokasi", field: "name", pinned: "left", minWidth: 220 },
      {
        headerName: "Tipe",
        field: "type",
        minWidth: 140,
        cellRenderer: (p) => <StatusBadge value={p.value} />,
      },
      { headerName: "Alamat", field: "address", minWidth: 280, valueFormatter: (p) => p.value || "-" },
      { headerName: "Telepon", field: "phone", minWidth: 160, valueFormatter: (p) => p.value || "-" },
      {
        headerName: "Status",
        field: "is_active",
        minWidth: 130,
        cellRenderer: (p) => <StatusBadge value={p.value ? "active" : "inactive"} label={p.value ? "Aktif" : "Nonaktif"} />,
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
          <RowActions
            labels={["Detail", "Edit", "Nonaktifkan"]}
            onAction={(label) => {
              const mapped = label === "Nonaktifkan" ? "Hapus" : label;
              handleRowAction(mapped, params.data);
            }}
          />
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const activeLocations = rows.filter((item) => item.is_active !== false).length;
  const officeCount = rows.filter((item) => item.type === "office").length;
  const factoryCount = rows.filter((item) => item.type === "factory").length;

  return (
    <AdminPageShell
      title="Manajemen Lokasi"
      subtitle="Kelola data lokasi asal, tujuan, dan lokasi kerja operasional."
      actions={
        <PrimaryButton icon={Plus} onClick={openCreateModal}>
          Tambah Lokasi
        </PrimaryButton>
      }
    >
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-3">
          <AdminMetricCard icon={MapPin} label="Total Lokasi" value={rows.length} helper="Semua lokasi" />
        </div>
        <div className="col-12 col-md-3">
          <AdminMetricCard icon={Building2} label="Aktif" value={activeLocations} helper="Bisa digunakan" tone="primary" />
        </div>
        <div className="col-12 col-md-3">
          <AdminMetricCard icon={Building2} label="Office" value={officeCount} helper="Lokasi kantor" />
        </div>
        <div className="col-12 col-md-3">
          <AdminMetricCard icon={Factory} label="Factory" value={factoryCount} helper="Lokasi pabrik" tone="warning" />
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
        title="Data Lokasi"
        description="Kelola lokasi asal, tujuan, kantor, pabrik, dan lokasi operasional."
        rowData={rows}
        columnDefs={columnDefs}
        loading={loading}
        loadingLabel="Mengambil data lokasi..."
        emptyLabel="Belum ada lokasi yang terdaftar."
        onRefresh={loadData}
        fileName="admin-locations.csv"
      />

      <Modal show={["create", "edit"].includes(modalMode)} onHide={closeModal} size="lg" centered scrollable>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton={!saving}>
            <Modal.Title className="header-font fw-bold">{modalMode === "create" ? "Tambah Lokasi" : "Edit Lokasi"}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <Form.Label>Nama Lokasi</Form.Label>
                <Form.Control name="name" value={form.name} onChange={handleChange} required placeholder="PABRIK SENTUL" />
              </div>
              <div className="col-12 col-md-6">
                <Form.Label>Kode Lokasi</Form.Label>
                <Form.Control name="code" value={form.code} onChange={handleChange} placeholder="Kosongkan untuk auto-generate" />
              </div>
              <div className="col-12 col-md-6">
                <Form.Label>Tipe</Form.Label>
                <Form.Select name="type" value={form.type} onChange={handleChange}>
                  {LOCATION_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {humanize(type)}
                    </option>
                  ))}
                </Form.Select>
              </div>
              <div className="col-12 col-md-6">
                <Form.Label>Telepon</Form.Label>
                <Form.Control name="phone" value={form.phone} onChange={handleChange} placeholder="021xxxx" />
              </div>
              <div className="col-12">
                <Form.Label>Alamat</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Alamat lengkap lokasi"
                />
              </div>
              <div className="col-12">
                <Form.Check type="switch" name="is_active" label="Lokasi aktif" checked={form.is_active} onChange={handleChange} />
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={closeModal} disabled={saving}>
              Batal
            </Button>
            <Button type="submit" disabled={saving} style={{ backgroundColor: "var(--airmail-mid)", borderColor: "var(--airmail-mid)" }}>
              {saving ? "Menyimpan..." : "Simpan"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={modalMode === "detail"} onHide={closeModal} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="header-font fw-bold">Detail Lokasi</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedRow && (
            <div className="row g-3">
              {["code", "name", "type", "phone", "address", "is_active", "created_at", "updated_at"].map((key) => (
                <div className="col-12 col-md-6" key={key}>
                  <div className="small text-muted">{humanize(key)}</div>
                  <div className="fw-semibold" style={{ color: "var(--airmail-ink)" }}>
                    {key.includes("_at")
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

      <Modal show={modalMode === "delete"} onHide={closeModal} centered>
        <Modal.Header closeButton={!saving}>
          <Modal.Title className="header-font fw-bold">Nonaktifkan Lokasi?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <p className="mb-0">
            Lokasi <strong>{selectedRow?.name}</strong> akan dinonaktifkan. Backend saat ini melakukan soft delete dengan mengubah status
            aktif lokasi.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" onClick={closeModal} disabled={saving}>
            Batal
          </Button>
          <Button variant="danger" onClick={handleDelete} disabled={saving}>
            {saving ? "Memproses..." : "Ya, Nonaktifkan"}
          </Button>
        </Modal.Footer>
      </Modal>
    </AdminPageShell>
  );
}
