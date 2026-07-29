const unwrapShipmentResponse = (response) => {
  if (response?.data?.data !== undefined) return response.data.data;
  if (response?.data !== undefined) return response.data;
  return response;
};

export function resolveShipmentListResponse(
  response,
  { fallbackPage = 1, fallbackLimit = 10 } = {},
) {
  const result = unwrapShipmentResponse(response) || {};

  return {
    rows: Array.isArray(result.rows) ? result.rows : [],
    pagination: result.pagination || {
      page: fallbackPage,
      limit: fallbackLimit,
      totalData: 0,
      totalPage: 1,
    },
  };
}

export function resolveShipmentDetailResponse(response) {
  const detail = unwrapShipmentResponse(response);
  return detail?.id ? detail : null;
}

export function resolveShipmentTrackingResponse(response) {
  const data = unwrapShipmentResponse(response) || {};

  return {
    shipment: data.shipment || null,
    timeline: Array.isArray(data.timeline) ? data.timeline : [],
  };
}

export function resolveShipmentTimeline(response, shipment) {
  const tracking = unwrapShipmentResponse(response);
  const timeline =
    tracking?.timeline || tracking?.data?.timeline || tracking?.data || tracking;

  if (Array.isArray(timeline)) return timeline;
  if (Array.isArray(shipment?.trackingLogs)) return shipment.trackingLogs;
  if (Array.isArray(shipment?.tracking)) return shipment.tracking;

  return [];
}
