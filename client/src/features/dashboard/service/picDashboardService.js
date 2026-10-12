import {
  getPicDriverMonitoring,
  getPicManageData,
  getPicShipmentQueue,
} from "../api/picDashboardApi";

export async function fetchPicDashboardData(options = {}) {
  const [manage, driverMonitoring, shipmentQueue] = await Promise.all([
    getPicManageData(options),
    getPicDriverMonitoring(options),
    getPicShipmentQueue(options),
  ]);

  return { manage, driverMonitoring, shipmentQueue };
}
