export function getUserLocation(user) {
    return (
        user?.location ||
        user?.defaultLocation ||
        user?.default_location ||
        user?.default_location_data ||
        null
    );
}

export function getLocationId(user, overrideOrigin) {
    const location = getUserLocation(user);
    return (
        overrideOrigin?.id ||
        location?.id ||
        user?.default_location_id ||
        user?.location_id ||
        ""
    );
}

export function getLocationName(user, overrideOrigin) {
    const location = getUserLocation(user);
    return (
        overrideOrigin?.name ||
        location?.name ||
        user?.location_name ||
        "-"
    );
}

export function getLocationSubtitle(item) {
    return (
        [item?.code, item?.address].filter(Boolean).join(" · ") ||
        item?.type ||
        "Tidak ada detail"
    );
}

export function getUserSubtitle(item) {
    return (
        item?.position + " - " + item?.defaultLocation?.name ||
        "Tidak ada detail"
    );
}

export function resolveShipmentRows(response) {
    const payload = response?.data?.data || response?.data || {};

    return {
        rows: Array.isArray(payload.rows) ? payload.rows : [],
        pagination: payload.pagination || {
            page: 1,
            limit: 10,
            totalData: 0,
            totalPage: 1,
        },
    };
}

export function getTrackingData(response) {
    const data = response?.data?.data || response?.data || {};

    return {
        shipment: data.shipment || null,
        timeline: Array.isArray(data.timeline) ? data.timeline : [],
    };
}

export function getDetailData(response) {
    const data = response?.data?.data || response?.data || null;
    return data?.id ? data : null;
}

export function isConfirmable(shipment) {
    return ["at_location", "delivered", "confirmed"].includes(shipment?.status);
}

export function isFinished(shipment) {
    return ["completed", "cancelled"].includes(shipment?.status);
}

export function canShowReturnAction(shipment) {
    if (shipment?.is_round_trip === true) return true;
    if (shipment?.is_round_trip === false) return false;

    return false;
}