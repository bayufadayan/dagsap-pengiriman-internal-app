import AdminLayout from "@/layouts/AdminLayout";
import AdminGridPanel from "@/components/shared/data-grid/AdminGridPanel";
import { getMonitoringShipmentsApi } from "@/api/searchService";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Breadcrumb, Spinner } from "react-bootstrap";
import { Activity, RefreshCcw } from "lucide-react";

const STATUS_STYLE_MAP = {
  PENDING: "bg-warning-subtle text-warning-emphasis",
  DRIVER_ASSIGNED: "bg-primary-subtle text-primary",
  IN_TRANSIT: "bg-info-subtle text-info-emphasis",
  PARTIAL_DELIVERED: "bg-primary-subtle text-primary",
  COMPLETED: "bg-success-subtle text-success",
  CANCELLED: "bg-danger-subtle text-danger",
  DELAYED: "bg-danger-subtle text-danger",
  FAILED: "bg-danger-subtle text-danger",
};

function formatDateTime(value) {
  if (!value) return "-";
  return new Date(value).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusBadge({ status }) {
  const className = STATUS_STYLE_MAP[status] || "bg-secondary-subtle text-secondary";
  return <span className={`badge rounded-pill px-3 py-2 ${className}`}>{status || "-"}</span>;
}

export default function MonitoringAdminPage() {
  const [shipments, setShipments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMonitoring = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await getMonitoringShipmentsApi();
      setShipments(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengambil data monitoring.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMonitoring();
  }, [fetchMonitoring]);

  const columnDefs = useMemo(
    () => [
      { field: "shipmentId", headerName: "No. Resi", minWidth: 170 },
      { field: "title", headerName: "Judul", minWidth: 220 },
      {
        headerName: "Driver",
        minWidth: 200,
        valueGetter: (params) => params.data?.driver?.fullname || "-",
      },
      {
        field: "status",
        headerName: "Status",
        minWidth: 160,
        cellRenderer: (params) => <StatusBadge status={params.value} />,
      },
      { field: "currentPos", headerName: "Lokasi Saat Ini", minWidth: 280 },
      {
        field: "progressText",
        headerName: "Progress",
        minWidth: 160,
        cellRenderer: (params) => (
          <div className="d-flex align-items-center gap-2 h-100">
            <div className="progress w-100" style={{ height: 8 }}>
              <div
                className="progress-bar bg-primary"
                style={{ width: params.data?.progress || 0 }}
              />
            </div>
            <span className="small fw-bold">{params.data?.progressText || "0%"}</span>
          </div>
        ),
      },
      {
        field: "lastUpdate",
        headerName: "Update Terakhir",
        minWidth: 170,
        valueFormatter: (params) => formatDateTime(params.value),
      },
    ],
    [],
  );

  const defaultColDef = useMemo(
    () => ({ flex: 1, sortable: true, filter: true, resizable: true }),
    [],
  );

  return (
    <AdminLayout title="Monitoring">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <div>
          <Breadcrumb className="mb-3">
            <Breadcrumb.Item href="/admin">Admin</Breadcrumb.Item>
            <Breadcrumb.Item active>Monitoring</Breadcrumb.Item>
          </Breadcrumb>
          <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-4 bg-primary-subtle text-primary"
                style={{ width: 48, height: 48 }}
              >
                <Activity size={24} />
              </div>
              <div>
                <h1 className="fs-5 fw-bold mb-0 text-dark">Live Monitoring</h1>
                <div className="text-secondary small">
                  Pantau shipment aktif dan posisi terakhirnya.
                </div>
              </div>
            </div>
            <button
              className="btn btn-outline-secondary rounded-pill px-4"
              onClick={fetchMonitoring}
            >
              <RefreshCcw size={16} className="me-2" /> Refresh
            </button>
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
            <div className="fw-semibold text-secondary">Memuat data monitoring...</div>
          </div>
        ) : (
          <AdminGridPanel
            rowData={shipments}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
          />
        )}
      </div>
    </AdminLayout>
  );
}
