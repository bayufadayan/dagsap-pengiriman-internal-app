export function getUserLocation(user) {
  return user?.location || user?.defaultLocation || user?.default_location || user?.default_location_data || null;
}

export function getLocationId(user, overrideOrigin) {
  const location = getUserLocation(user);
  return overrideOrigin?.id || location?.id || user?.default_location_id || user?.location_id || "";
}

export function getLocationName(user, overrideOrigin) {
  const location = getUserLocation(user);
  return overrideOrigin?.name || location?.name || user?.location_name || "-";
}

export function getLocationSubtitle(item) {
  return [item?.code, item?.address].filter(Boolean).join(" · ") || item?.type || "Tidak ada detail";
}

export function getUserSubtitle(item) {
  return (
    // item?.position + " - " + item?.defaultLocation?.name ||
    item?.defaultLocation?.name || "Tidak ada detail"
  );
}
