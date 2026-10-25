const FILTER_MAX_AGE = 10 * 60 * 1000;

function readTabFilters(userId) {
  try {
    const key = `spid_shipment_tab_filters_${userId}`;
    const data = JSON.parse(window.localStorage.getItem(key) ?? "{}");

    if (data && typeof data === "object" && !Array.isArray(data)) {
      return data;
    }
  } catch {
    return {};
  }

  return {};
}

export function readShipmentTabRestoreEnabled(userId) {
  if (!userId) return false;

  try {
    const key = `spid_shipment_tab_restore_enabled_${userId}`;

    return window.localStorage.getItem(key) !== "false";
  } catch {
    return false;
  }
}

export function writeShipmentTabRestoreEnabled(userId, enabled) {
  if (!userId) return false;

  try {
    if (!enabled) {
      window.localStorage.removeItem(`spid_shipment_tab_filters_${userId}`);
    }

    const key = `spid_shipment_tab_restore_enabled_${userId}`;

    window.localStorage.setItem(key, JSON.stringify(enabled));

    return true;
  } catch {
    return false;
  }
}

export function clearShipmentTabFilter(userId, tab) {
  if (!userId) return;

  try {
    const data = readTabFilters(userId);

    delete data[tab];

    window.localStorage.setItem(`spid_shipment_tab_filters_${userId}`, JSON.stringify(data));
  } catch {
    return;
  }
}

export function saveShipmentTabFilter(userId, tab, q, page) {
  if (!userId) return;

  if (!q.trim() && page === 1) {
    clearShipmentTabFilter(userId, tab);
    return;
  }

  try {
    const data = readTabFilters(userId);
    const previous = data[tab];

    if (previous?.q === q && previous.page === page) {
      return;
    }

    data[tab] = {
      q,
      page,
      updatedAt: Date.now(),
    };

    window.localStorage.setItem(`spid_shipment_tab_filters_${userId}`, JSON.stringify(data));
  } catch {
    return;
  }
}

export function restoreShipmentTabFilter(userId, tab) {
  if (!userId) return null;

  const saved = readTabFilters(userId)[tab];

  if (!saved) return null;

  const now = Date.now();
  const isValid =
    typeof saved.q === "string" &&
    Number.isSafeInteger(saved.page) &&
    saved.page > 0 &&
    Number.isFinite(saved.updatedAt) &&
    saved.updatedAt <= now &&
    now - saved.updatedAt < FILTER_MAX_AGE;

  if (!isValid || (!saved.q.trim() && saved.page === 1)) {
    clearShipmentTabFilter(userId, tab);
    return null;
  }

  return saved;
}
