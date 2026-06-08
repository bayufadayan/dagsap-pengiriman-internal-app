import { DEFAULT_USER_DASHBOARD_DATA } from "@/lib/constants/defaultValues";
import { mapShipmentCard, mapIncomingCard } from "./shipmentMapper";

export function normalizeDashboardData(queryData) {
  if (queryData?.data?.summary) {
    const data = queryData.data;

    const summaryMapped = [
      {
        label: "Aktif",
        value: Number(data.summary.active_shipments),
        variant: "primary",
        description: "Sedang berjalan",
      },
      {
        label: "Pending",
        value: Number(data.summary.pending_shipments),
        variant: "warning",
        description: "Menunggu proses",
      },
      {
        label: "Selesai",
        value: Number(data.summary.complete_shipments),
        variant: "success",
        description: "Pengiriman selesai",
      },
      {
        label: "Incoming",
        value: Number(data.summary.incoming_shipments),
        variant: "info",
        description: "Menuju Anda",
      },
    ];

    console.log("dari mapping", data.recentIncoming);
    return {
      summary: summaryMapped,
      recentShipments: (data.recentShipments || []).map(mapShipmentCard),
      recentIncoming: (data.recentIncoming || []).map(mapIncomingCard),
    };
  }

  return DEFAULT_USER_DASHBOARD_DATA;
}
