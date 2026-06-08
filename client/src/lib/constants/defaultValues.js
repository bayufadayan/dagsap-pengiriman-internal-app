export const DEFAULT_USER_DASHBOARD_DATA = {
  summary: [
    {
      label: "Aktif",
      value: 0,
      variant: "primary",
      description: "Sedang berjalan",
    },
    {
      label: "Pending",
      value: 0,
      variant: "warning",
      description: "Menunggu proses",
    },
    {
      label: "Selesai",
      value: 0,
      variant: "success",
      description: "Pengiriman selesai",
    },
    {
      label: "Incoming",
      value: 0,
      variant: "info",
      description: "Menuju Anda",
    },
  ],
  recentShipments: [],
  recentIncoming: [],
};

export const DEFAULT_DRIVER_DASHBOARD_DATA = {
  summary: {
    totalTasks: 0,
    pickupTasks: 0,
    inTransitTasks: 0,
    completedTasks: 0,
    cancelledTasks: 0,
    issueTasks: 0,
  },
  stats: [
    {
      label: "Pickup",
      value: 0,
      description: "Menunggu diambil",
      variant: "warning",
    },
    {
      label: "Di Jalan",
      value: 0,
      description: "Sedang diantar",
      variant: "primary",
    },
    {
      label: "Selesai",
      value: 0,
      description: "Total selesai",
      variant: "success",
    },
  ],
  tasks: [],
  history: [],
};

export const DEFAULT_ADMIN_DASHBOARD_DATA = {
  summary: {
    totalShipments: 0,
    totalUsers: 0,
    totalDrivers: 0,
    pendingAssignments: 0,
    activeAssignments: 0,
    activeShipments: 0,
    completedShipments: 0,
    cancelledShipments: 0,
    issueShipments: 0,
    todayShipments: 0,
  },
  weeklyShipments: [],
  shipments: [],
  recentActivities: [],
};
