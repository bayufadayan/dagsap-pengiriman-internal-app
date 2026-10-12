function mapDriverBox(row, dashboardStatus) {
  const box = row?.box ?? {};

  return {
    ...box,
    name: box.name || box.code || "Box tanpa nama",
    shipment_count: Number(box.shipment_count ?? 0),
    dashboard_status: dashboardStatus,
    trip: row?.trip ?? null,
    driver: row?.driver ?? null,
    kenek: row?.kenek ?? null,
    delivery_proof_url: box.delivery_proof_url ?? null,
  };
}

export function mapDriverDashboardData(data) {
  const assignedRows = Array.isArray(data?.assigned_boxes) ? data.assigned_boxes : [];
  const carryingRows = Array.isArray(data?.carrying_boxes) ? data.carrying_boxes : [];
  const completedRows = Array.isArray(data?.recent_completed_boxes)
    ? data.recent_completed_boxes
    : [];

  return {
    counts: {
      assigned: Number(data?.counts?.assigned ?? assignedRows.length),
      carrying: Number(data?.counts?.carrying ?? carryingRows.length),
      completed_total: Number(data?.counts?.completed_total ?? 0),
    },
    assigned_boxes: assignedRows.map((row) => mapDriverBox(row, "assigned")),
    carrying_boxes: carryingRows.map((row) => mapDriverBox(row, "carrying")),
    recent_completed_boxes: completedRows.map((row) => mapDriverBox(row, "completed")),
  };
}
