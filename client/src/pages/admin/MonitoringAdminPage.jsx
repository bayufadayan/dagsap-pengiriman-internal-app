import AdminLayout from "@/layouts/AdminLayout";
import AdminGridPanel from "@/components/shared/data-grid/AdminGridPanel";
import { Activity } from "lucide-react";
import { useMemo } from "react";
import { Breadcrumb } from "react-bootstrap";

const monitorRows = [
  {
    shipmentId: "SPID-2026-0002",
    driver: "Driver 1",
    currentPos: "Menuju Gudang Utama",
    progress: "50%",
    lastUpdate: "10 menit lalu",
  },
  {
    shipmentId: "SPID-2026-0008",
    driver: "Driver 2",
    currentPos: "Menuju QC Lab",
    progress: "20%",
    lastUpdate: "Baru saja",
  },
];

export default function MonitoringAdminPage() {
  const columnDefs = useMemo(
    () => [
      { field: "shipmentId", headerName: "No. Resi", minWidth: 160 },
      { field: "driver", headerName: "Driver Bertugas", minWidth: 180 },
      { field: "currentPos", headerName: "Status Lokasi", minWidth: 250 },
      {
        field: "progress",
        headerName: "Progress",
        minWidth: 150,
        cellRenderer: (params) => (
          <div className="d-flex align-items-center h-100">
            <div className="progress w-100" style={{ height: 8 }}>
              <div className="progress-bar bg-primary" style={{ width: params.value }}></div>
            </div>
            <span className="ms-2 small fw-bold">{params.value}</span>
          </div>
        ),
      },
      { field: "lastUpdate", headerName: "Update Terakhir", minWidth: 150 },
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
                Pantau status driver dan resi yang sedang berjalan.
              </div>
            </div>
          </div>
        </div>

        <AdminGridPanel
          rowData={monitorRows}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
        />
      </div>
    </AdminLayout>
  );
}
