import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Button, Form, Modal } from "react-bootstrap";
import { Building2, Factory, MapPinned, Plus } from "lucide-react";

import AdminPageShell from "../components/AdminPageShell";
import AdminDataGrid, {
  AdminMetricCard,
  PrimaryButton,
  RowActions,
  StatusBadge,
  formatDateTime,
  humanize,
} from "../components/AdminDataGrid";
import {
  createAdminLocation,
  deleteAdminLocation,
  getAdminLocations,
  getApiErrorMessage,
  unwrapRows,
  updateAdminLocation,
} from "../api/adminApi";

const LOCATION_TYPES = ["office", "factory", "other"];
const FLOW_TYPE = ["standard", "pic_less"];
const PICKUP_MODE = ["pic_assigned", "driver_self_service"];

const EMPTY_FORM = {
  name: "",
  code: "",
  type: "other",
  location_flow_type: "standard",
  pickup_assignment_mode: "driver_self_service",
  address: "",
  phone: "",
  is_active: true,
};

export default function AdminLocationsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");
  const [modalError, setModalError] = useState("");
  const [success, setSuccess] = useState("");
  const [modalMode, setModalMode] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadData = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const response = await getAdminLocations();
      setRows(unwrapRows(response));
    } catch (error) {
      setPageError(getApiErrorMessage(error, "Gagal mengambil data lokasi."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  function resetModal() {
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
      name: row.name || "",
      code: row.code || "",
      type: row.type || "other",
      location_flow_type: row.location_flow_type || "standard",
      pickup_assignment_mode: row.pickup_assignment_mode || "driver_self_service",
      address: row.address || "",
      phone: row.phone || "",
      is_active: row.is_active !== false,
    });
    setModalMode("edit");
    setModalError("");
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

  function closeModal() {
    if (!saving) resetModal();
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
    if (label === "Hapus") openDeleteModal(row);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setModalError("");

    const payload = {
      name: form.name.trim(),
      code: form.code.trim(),
      type: form.type.trim(),
      location_flow_type: form.location_flow_type.trim(),
      pickup_assignment_mode: form.pickup_assignment_mode.trim(),
      address: form.address.trim(),
      phone: form.phone.trim() || undefined,
      is_active: Boolean(form.is_active),
    };

    try {
      if (modalMode === "create") {
        await createAdminLocation(payload);
        setSuccess("Lokasi berhasil dibuat.");
      }

      if (modalMode === "edit" && selectedRow) {
        await updateAdminLocation(selectedRow.id, payload);
        setSuccess("Lokasi berhasil diperbarui.");
      }

      await loadData();
      resetModal();
    } catch (error) {
      setModalError(getApiErrorMessage(error, "Gagal menyimpan data lokasi."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!selectedRow) return;

    setSaving(true);
    setModalError("");

    try {
      await deleteAdminLocation(selectedRow.id);
      await loadData();
      resetModal();
      setSuccess("Lokasi berhasil dinonaktifkan.");
    } catch (error) {
      setModalError(getApiErrorMessage(error, "Gagal menonaktifkan lokasi."));
    } finally {
      setSaving(false);
    }
  }

  const columnDefs = useMemo(
    () => [
      { headerName: "Kode", field: "code", pinned: "left", minWidth: 145 },
      { headerName: "Nama Lokasi", field: "name", pinned: "left", minWidth: 220 },
      {
        headerName: "Tipe",
        field: "type",
        minWidth: 135,
        cellRenderer: (params) => <StatusBadge value={params.value} />,
      },
      {
        headerName: "Tipe ALur Lokasi",
        field: "location_flow_type",
        minWidth: 135,
        valueFormatter: (params) => params.value || "-",
      },
      {
        headerName: "Mode Pickup",
        field: "pickup_assignment_mode",
        minWidth: 135,
        valueFormatter: (params) => params.value || "-",
      },
      {
        headerName: "Alamat",
        field: "address",
        minWidth: 320,
        valueFormatter: (params) => params.value || "-",
      },
      {
        headerName: "Telepon",
        field: "phone",
        minWidth: 155,
        valueFormatter: (params) => params.value || "-",
      },
      {
        headerName: "Status",
        field: "is_active",
        minWidth: 125,
        cellRenderer: (params) => (
          <StatusBadge value={params.value ? "active" : "inactive"} label={params.value ? "Aktif" : "Nonaktif"} />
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
        minWidth: 235,
        sortable: false,
        filter: false,
        floatingFilter: false,
        cellRenderer: (params) => <RowActions onAction={(label) => handleRowAction(label, params.data)} />,
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const activeCount = rows.filter((row) => row.is_active !== false).length;
  const officeCount = rows.filter((row) => row.type === "office").length;
  const factoryCount = rows.filter((row) => row.type === "factory").length;

  return (
    <AdminPageShell
      title="Manajemen Lokasi"
      subtitle="Kelola kantor, pabrik, alamat, tipe alur, dan status lokasi."
      actions={
        <PrimaryButton icon={Plus} onClick={openCreateModal}>
          Tambah Lokasi
        </PrimaryButton>
      }
    >
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <AdminMetricCard
            icon={MapPinned}
            label="Lokasi Aktif"
            value={activeCount}
            helper="Dapat digunakan untuk operasional"
            tone="primary"
          />
        </div>
        <div className="col-12 col-md-4">
          <AdminMetricCard icon={Building2} label="Kantor" value={officeCount} helper="Lokasi bertipe office" />
        </div>
        <div className="col-12 col-md-4">
          <AdminMetricCard icon={Factory} label="Pabrik" value={factoryCount} helper="Lokasi bertipe factory" />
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
        title="Data Lokasi"
        description="Daftar seluruh lokasi operasional pada sistem."
        rowData={rows}
        columnDefs={columnDefs}
        loading={loading}
        loadingLabel="Mengambil data lokasi..."
        emptyLabel="Belum ada lokasi yang terdaftar."
        onRefresh={loadData}
        fileName="admin-locations.csv"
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
              {modalMode === "create" ? "Tambah Lokasi" : "Edit Lokasi"}
            </Modal.Title>
          </Modal.Header>

          <Modal.Body>
            {modalError && <Alert variant="danger">{modalError}</Alert>}

            <div className="row g-3">
              <div className="col-12 col-md-8">
                <Form.Label>Nama Lokasi</Form.Label>
                <Form.Control
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  minLength={2}
                  placeholder="GRAND WIJAYA"
                />
              </div>

              <div className="col-12 col-md-4">
                <Form.Label>Kode</Form.Label>
                <Form.Control
                  name="code"
                  value={form.code}
                  onChange={handleChange}
                  placeholder="Kosongkan untuk otomatis"
                />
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
                <Form.Control name="phone" value={form.phone} onChange={handleChange} placeholder="021-xxxxxxx" />
              </div>

              <div className="col-12 col-md-6">
                <Form.Label>Tipe Alur</Form.Label>
                <Form.Select name="location_flow_type" value={form.location_flow_type} onChange={handleChange}>
                  {FLOW_TYPE.map((flow) => (
                    <option key={flow} value={flow}>
                      {humanize(flow)}
                    </option>
                  ))}
                </Form.Select>
              </div>

              <div className="col-12 col-md-6">
                <Form.Label>Mode Pickup</Form.Label>
                <Form.Select name="pickup_assignment_mode" value={form.pickup_assignment_mode} onChange={handleChange}>
                  {PICKUP_MODE.map((mode) => (
                    <option key={mode} value={mode}>
                      {humanize(mode)}
                    </option>
                  ))}
                </Form.Select>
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
                <Form.Check
                  type="switch"
                  name="is_active"
                  checked={form.is_active}
                  onChange={handleChange}
                  label="Lokasi aktif dan dapat digunakan"
                />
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

      <Modal show={modalMode === "detail"} onHide={closeModal} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="header-font fw-bold">Detail Lokasi</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedRow && (
            <div className="row g-3">
              {[
                ["Kode", selectedRow.code],
                ["Nama", selectedRow.name],
                ["Tipe", humanize(selectedRow.type)],
                ["Status", selectedRow.is_active !== false ? "Aktif" : "Nonaktif"],
                ["Tipe Alur Lokasi", humanize(selectedRow.location_flow_type)],
                ["Mode Pickup", humanize(selectedRow.pickup_assignment_mode)],
                ["Telepon", selectedRow.phone],
                ["Alamat", selectedRow.address],
                ["Dibuat", formatDateTime(selectedRow.created_at)],
                ["Diperbarui", formatDateTime(selectedRow.updated_at)],
              ].map(([label, value]) => (
                <div className={label === "Alamat" ? "col-12" : "col-12 col-md-6"} key={label}>
                  <div className="small text-muted">{label}</div>
                  <div className="fw-semibold" style={{ color: "var(--airmail-ink)" }}>
                    {value || "-"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Modal.Body>
      </Modal>

      <Modal show={modalMode === "delete"} onHide={closeModal} centered backdrop={saving ? "static" : true}>
        <Modal.Header closeButton={!saving}>
          <Modal.Title className="header-font fw-bold">Nonaktifkan Lokasi?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {modalError && <Alert variant="danger">{modalError}</Alert>}
          <p className="mb-0">
            Lokasi <strong>{selectedRow?.name}</strong> akan dinonaktifkan, bukan dihapus permanen. Lokasi dapat
            diaktifkan kembali melalui menu Edit.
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
