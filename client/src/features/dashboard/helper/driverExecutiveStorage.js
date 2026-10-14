// Hanya menyimpan referensi trip dari POST pickup yang sukses di browser ini.
// Backend tetap menentukan apakah trip boleh diserahkan.
export function getStoredExecutiveTrips(userId) {
  if (!userId) return [];
  try {
    const saved = JSON.parse(localStorage.getItem(`spid-executive-trips:${userId}`) ?? "[]");
    return Array.isArray(saved) ? saved.filter((item) => item?.id && item?.code) : [];
  } catch {
    return [];
  }
}

export function saveExecutiveTrips(userId, trips) {
  if (!userId) return;
  try {
    localStorage.setItem(`spid-executive-trips:${userId}`, JSON.stringify(trips));
  } catch {
    // Browser yang membatasi storage tetap boleh memakai state React selama tab terbuka.
  }
}

export function mapExecutivePickupTrip(data) {
  return {
    ...data.trip,
    shipment: data.shipment,
    from_location: data.from_location,
    destination_location: data.to_location,
  };
}
