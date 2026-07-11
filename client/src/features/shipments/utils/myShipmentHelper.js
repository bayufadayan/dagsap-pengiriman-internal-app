export function resolveListResponse(response, fallbackPage = 1) {
    const result = response?.data?.data || response?.data || {};

    return {
        rows: Array.isArray(result.rows) ? result.rows : [],
        pagination: result.pagination || {
            page: fallbackPage,
            limit: 5,
            totalData: 0,
            totalPage: 1,
        },
    };
}

export function resolveTrackingResponse(response) {
    const data = response?.data?.data || response?.data || {};

    return {
        shipment: data.shipment || null,
        timeline: Array.isArray(data.timeline) ? data.timeline : [],
    };
}

export function canCancelShipment(shipment) {
    const CANCELABLE_STATUSES = ["pending", "at_origin", "boxed", "ready_for_pickup"];

    return CANCELABLE_STATUSES.includes(String(shipment?.status || "").toLowerCase());
}