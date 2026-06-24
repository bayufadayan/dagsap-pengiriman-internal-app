import { useMemo } from "react";
import {
  AlertTriangle,
  Boxes,
  ClipboardList,
  MapPinned,
  Package,
  Route,
  Users,
} from "lucide-react";

import AdminPageShell from "@/features/admin/components/AdminPageShell";
import AdminDataGrid, {
  AdminMetricCard,
  RowActions,
  StatusBadge,
  formatDateTime,
} from "@/features/admin/components/AdminDataGrid";
import {
  adminBoxes,
  adminComplaints,
  adminDriverTrips,
  adminLocations,
  adminShipments,
  adminUsers,
} from "@/features/admin/data/adminDummyData";

export default function AdminDashboardPage() {
  const recentShipmentColumns = useMemo(
    () => [
      { headerName: "Kode Kiriman", field: "code", pinned: "left", minWidth: 170 },
      { headerName: "Pengirim", field: "sender_name" },
      { headerName: "Penerima", field: "recipient_name" },
      { headerName: "Asal", field: "origin_location" },
      { headerName: "Tujuan", field: "destination_location" },
      {
        headerName: "Status",
        field: "status",
        cellRenderer: (params) => <StatusBadge value={params.value} />,
      },
      {
        headerName: "Dibuat",
        field: "created_at",
        valueFormatter: (params) => formatDateTime(params.value),
      },
      {
        headerName: "Aksi",
        field: "id",
        sortable: false,
        filter: false,
        floatingFilter: false,
        cellRenderer: () => <RowActions labels={["Detail"]} />,
      },
    ],
    [],
  );

  const complaintColumns = useMemo(
    () => [
      { headerName: "Shipment", field: "shipment_code", pinned: "left", minWidth: 170 },
      { headerName: "Pelapor", field: "reported_by" },
      {
        headerName: "Assigned",
        field: "assigned_to",
        valueFormatter: (params) => params.value || "Belum ditugaskan",
      },
      {
        headerName: "Status",
        field: "status",
        cellRenderer: (params) => <StatusBadge value={params.value} />,
      },
      {
        headerName: "Dibuat",
        field: "created_at",
        valueFormatter: (params) => formatDateTime(params.value),
      },
      {
        headerName: "Aksi",
        field: "id",
        sortable: false,
        filter: false,
        floatingFilter: false,
        cellRenderer: () => <RowActions labels={["Review"]} />,
      },
    ],
    [],
  );

  const openComplaints = adminComplaints.filter((item) =>
    ["open", "in_review"].includes(item.status),
  );
  const activeTrips = adminDriverTrips.filter((item) =>
    ["preparing", "departed", "arrived"].includes(item.status),
  );
  const activeShipments = adminShipments.filter(
    (item) => !["completed", "confirmed", "cancelled"].includes(item.status),
  );

  return (
    <AdminPageShell
      title="Dashboard Admin"
      subtitle="Ringkasan operasional pengiriman internal, box, trip driver, dan komplain."
      eyebrow="Overview"
    >
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <AdminMetricCard
            icon={Package}
            label="Kiriman Aktif"
            value={activeShipments.length}
            helper="Belum selesai/confirmed"
            tone="primary"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <AdminMetricCard
            icon={Route}
            label="Trip Berjalan"
            value={activeTrips.length}
            helper="Preparing sampai arrived"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <AdminMetricCard
            icon={Boxes}
            label="Total Box"
            value={adminBoxes.length}
            helper="Box operasional terdata"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <AdminMetricCard
            icon={AlertTriangle}
            label="Komplain Terbuka"
            value={openComplaints.length}
            helper="Open dan in review"
            tone="danger"
          />
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <AdminMetricCard
            icon={Users}
            label="Pengguna"
            value={adminUsers.length}
            helper="User, PIC, Driver, Admin"
          />
        </div>
        <div className="col-12 col-md-4">
          <AdminMetricCard
            icon={MapPinned}
            label="Lokasi Aktif"
            value={adminLocations.filter((item) => item.is_active).length}
            helper="Office, factory, other"
          />
        </div>
        <div className="col-12 col-md-4">
          <AdminMetricCard
            icon={ClipboardList}
            label="Selesai Hari Ini"
            value="2"
            helper="Shipment confirmed/completed"
            tone="warning"
          />
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-xl-8">
          <div className="mb-2">
            <h2
              className="header-font fw-bold mb-1"
              style={{ color: "var(--airmail-ink)", fontSize: "1.04rem" }}
            >
              Kiriman Terbaru
            </h2>
            <p
              className="body-font mb-0"
              style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
            >
              Pantauan singkat dari tabel shipments.
            </p>
          </div>
          <AdminDataGrid
            rowData={adminShipments}
            columnDefs={recentShipmentColumns}
            height={390}
            pageSize={5}
          />
        </div>

        <div className="col-12 col-xl-4">
          <div className="mb-2">
            <h2
              className="header-font fw-bold mb-1"
              style={{ color: "var(--airmail-ink)", fontSize: "1.04rem" }}
            >
              Komplain Perlu Tindakan
            </h2>
            <p
              className="body-font mb-0"
              style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
            >
              Open dan in review dari complaints.
            </p>
          </div>
          <AdminDataGrid
            rowData={openComplaints}
            columnDefs={complaintColumns}
            height={390}
            pageSize={5}
          />
        </div>
      </div>
    </AdminPageShell>
  );
}
