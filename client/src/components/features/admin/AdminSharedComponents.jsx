import { AlertTriangle, Loader2, Plus, RefreshCcw, Search, X } from "lucide-react";
import { Alert, Breadcrumb, Form, Modal, Spinner } from "react-bootstrap";
import { getStatusBadgeVariant, getStatusLabel } from "@/lib/utils/adminUtils";

export function PageHeader({ title, description, icon: Icon, breadcrumb = [], action }) {
  return (
    <div>
      {breadcrumb.length > 0 && (
        <Breadcrumb className="mb-3">
          <Breadcrumb.Item href="/admin">Admin</Breadcrumb.Item>
          {breadcrumb.map((item) => (
            <Breadcrumb.Item key={item.label} active={item.active} href={item.href}>
              {item.label}
            </Breadcrumb.Item>
          ))}
        </Breadcrumb>
      )}

      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
        <div className="d-flex align-items-center gap-3">
          {Icon && (
            <div
              className="d-flex align-items-center justify-content-center rounded-4 bg-primary-subtle text-primary"
              style={{ width: 48, height: 48 }}
            >
              <Icon size={24} />
            </div>
          )}

          <div>
            <h1 className="fs-5 fw-bold mb-0 text-dark">{title}</h1>
            {description && <div className="text-secondary small">{description}</div>}
          </div>
        </div>

        {action}
      </div>
    </div>
  );
}

export function StatusBadge({ status, children }) {
  const variant = getStatusBadgeVariant(status);

  return (
    <span className={`badge rounded-pill px-3 py-2 bg-${variant}-subtle text-${variant}-emphasis`}>
      {children ?? getStatusLabel(status)}
    </span>
  );
}

export function ActiveBadge({ value }) {
  return <StatusBadge status={Boolean(value)}>{value ? "Aktif" : "Nonaktif"}</StatusBadge>;
}

export function DataState({ isLoading, error, loadingText = "Memuat data...", children }) {
  if (isLoading) {
    return (
      <div className="bg-white border rounded-4 shadow-sm p-5 text-center">
        <Spinner animation="border" role="status" className="mx-auto mb-3" />
        <div className="fw-semibold text-secondary">{loadingText}</div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger" className="rounded-4 mb-0">
        {error}
      </Alert>
    );
  }

  return children;
}

export function EmptyState({
  title = "Data belum tersedia",
  description = "Belum ada data yang bisa ditampilkan.",
}) {
  return (
    <div className="bg-white border rounded-4 p-5 text-center">
      <div
        className="rounded-circle bg-warning-subtle text-warning-emphasis d-inline-flex align-items-center justify-content-center mb-3"
        style={{ width: 54, height: 54 }}
      >
        <AlertTriangle size={24} />
      </div>
      <h2 className="h6 fw-bold mb-1">{title}</h2>
      <p className="small text-secondary mb-0">{description}</p>
    </div>
  );
}

export function FilterCard({ children }) {
  return <div className="bg-white border rounded-4 shadow-sm p-3">{children}</div>;
}

export function SearchInput({ value, onChange, placeholder = "Cari data..." }) {
  return (
    <div className="input-group">
      <span className="input-group-text bg-light text-secondary">
        <Search size={16} />
      </span>
      <input
        type="text"
        className="form-control"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button type="button" className="btn btn-light border" onClick={() => onChange("")}>
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export function RefreshButton({ onClick, isLoading }) {
  return (
    <button type="button" className="btn btn-outline-secondary rounded-3" onClick={onClick}>
      {isLoading ? (
        <Loader2 size={16} className="me-2 animate-spin" />
      ) : (
        <RefreshCcw size={16} className="me-2" />
      )}
      Refresh
    </button>
  );
}

export function CreateButton({ children = "Tambah Data", onClick }) {
  return (
    <button type="button" className="btn btn-primary rounded-3 fw-semibold" onClick={onClick}>
      <Plus size={16} className="me-2" />
      {children}
    </button>
  );
}

export function ActionButtons({ children }) {
  return <div className="d-flex align-items-center gap-2 h-100">{children}</div>;
}

export function FormModal({
  show,
  onHide,
  title,
  children,
  onSubmit,
  submitLabel = "Simpan",
  isSaving = false,
  size = "lg",
}) {
  return (
    <Modal show={show} onHide={onHide} centered size={size}>
      <Modal.Header closeButton={!isSaving}>
        <Modal.Title className="fs-5 fw-bold">{title}</Modal.Title>
      </Modal.Header>

      <Form onSubmit={onSubmit}>
        <Modal.Body>{children}</Modal.Body>

        <Modal.Footer>
          <button type="button" className="btn btn-light" onClick={onHide} disabled={isSaving}>
            Batal
          </button>
          <button type="submit" className="btn btn-primary fw-semibold" disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 size={16} className="me-2 animate-spin" />
                Menyimpan...
              </>
            ) : (
              submitLabel
            )}
          </button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export function ConfirmDialog({
  show,
  title = "Konfirmasi Aksi",
  description,
  confirmLabel = "Ya, lanjutkan",
  confirmVariant = "danger",
  isLoading = false,
  onCancel,
  onConfirm,
}) {
  return (
    <Modal show={show} onHide={onCancel} centered>
      <Modal.Header closeButton={!isLoading}>
        <Modal.Title className="fs-5 fw-bold">{title}</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <p className="text-secondary mb-0">{description}</p>
      </Modal.Body>

      <Modal.Footer>
        <button type="button" className="btn btn-light" onClick={onCancel} disabled={isLoading}>
          Batal
        </button>
        <button
          type="button"
          className={`btn btn-${confirmVariant}`}
          onClick={onConfirm}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 size={16} className="me-2 animate-spin" />
              Memproses...
            </>
          ) : (
            confirmLabel
          )}
        </button>
      </Modal.Footer>
    </Modal>
  );
}

export function FieldErrorAlert({ message }) {
  if (!message) return null;

  return (
    <Alert variant="danger" className="small rounded-3 mb-3">
      {message}
    </Alert>
  );
}
