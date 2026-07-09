export function normalizeTrackingData(response, shipment) {
    const timeline = response?.data?.timeline || response?.timeline || response?.data || response;

    if (Array.isArray(timeline)) return timeline;
    if (Array.isArray(shipment?.trackingLogs)) return shipment.trackingLogs;
    if (Array.isArray(shipment?.tracking)) return shipment.tracking;

    return [];
}

export function canConfirmShipment(shipment) {
    if (!shipment) return false;
    return !["completed", "cancelled"].includes(String(shipment.status || "").toLowerCase());
}

export function canCreateReturnShipment(shipment) {
    if (!shipment?.is_round_trip) return false;
    return !["cancelled", "returning"].includes(String(shipment.status || "").toLowerCase());
}