import AdminLayout from "@/layouts/AdminLayout";
import AdminGridPanel from "@/components/shared/data-grid/AdminGridPanel";
import { ClipboardList } from "lucide-react";
import { useMemo } from "react";
import { Breadcrumb } from "react-bootstrap";

const plottingRows = [
  {
    shipmentId: "SPID-2026-0003",
    title: "Dokumen Pajak",
    creator: "Finance Dept",
    route: "KP-FIN -> GDG-UTM",
    date: "29 Mei 2026",
  },
  {
    shipmentId: "SPID-2026-0005",
    title: "Sampel Produksi",
    creator: "QC Lab",
    route: "QC-LAB -> KP-HRD",
    date: "29 Mei 2026",
  },
];

export default function AssignmentsAdminPage() {
  const columnDefs = useMemo(
    () => [
      { field: "shipmentId", headerName: "No. Resi", minWidth: 160 },
      { field: "title", headerName: "Judul Pengiriman", minWidth: 200 },
      { field: "creator", headerName: "Pembuat", minWidth: 150 },
      { field: "route", headerName: "Rute Ringkas", minWidth: 200 },
      { field: "date", headerName: "Tanggal Dibuat", minWidth: 150 },
      {
        headerName: "Plotting Driver",
        minWidth: 180,
        sortable: false,
        filter: false,
        cellRenderer: () => (
          <button type="button" className="btn btn-primary btn-sm rounded-pill px-4 fw-bold">
            Pilih Driver
          </button>
        ),
      },
    ],
    [],
  );

  const defaultColDef = useMemo(
    () => ({ flex: 1, sortable: true, filter: true, resizable: true }),
    [],
  );

  return (
    <AdminLayout title="Plotting Driver">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <div>
          <Breadcrumb className="mb-3">
            <Breadcrumb.Item href="/admin">Admin</Breadcrumb.Item>
            <Breadcrumb.Item active>Plotting Driver</Breadcrumb.Item>
          </Breadcrumb>
          <div className="d-flex align-items-center gap-3">
            <div
              className="d-flex align-items-center justify-content-center rounded-4 bg-primary-subtle text-primary"
              style={{ width: 48, height: 48 }}
            >
              <ClipboardList size={24} />
            </div>
            <div>
              <h1 className="fs-5 fw-bold mb-0 text-dark">Plotting Driver</h1>
              <div className="text-secondary small">
                Tugaskan driver untuk resi berstatus Menunggu.
              </div>
            </div>
          </div>
        </div>

        <AdminGridPanel
          rowData={plottingRows}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
        />
      </div>
    </AdminLayout>
  );
}
