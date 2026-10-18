import { AppError } from '#shared/errors/app.error';

import * as repository from './dashboard.repository.js';

function getJakartaDay(date) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

function getDayBefore(date, days) {
  const previous = new Date(`${date}T00:00:00.000Z`);
  previous.setUTCDate(previous.getUTCDate() - days);
  return previous.toISOString().slice(0, 10);
}

function getPeriod(query) {
  const today = getJakartaDay(new Date());
  const to = query.to ?? today;
  const from = query.from ?? getDayBefore(to, 6);
  const span = Math.round((Date.parse(to) - Date.parse(from)) / 86400000);

  if (span < 0 || span > 89) {
    throw new AppError('Rentang dashboard harus antara 1 sampai 90 hari', 400);
  }

  // Batas eksklusif: pukul 00.00 WIB sehari setelah tanggal akhir.
  const endDay = new Date(`${to}T00:00:00.000Z`);
  endDay.setUTCDate(endDay.getUTCDate() + 1);
  return {
    start: new Date(`${from}T00:00:00+07:00`),
    end: new Date(`${endDay.toISOString().slice(0, 10)}T00:00:00+07:00`),
    from, to, days: span + 1,
    locationId: query.location_id,
  };
}

function withMetadata(period, data) {
  return {
    ...data,
    filters: { from: period.from, to: period.to, location_id: period.locationId ?? null },
    generated_at: new Date().toISOString(),
  };
}

export const getAdminDashboardOverview = async (query) => {
  const period = getPeriod(query);
  const totals = await repository.countOverview(period);
  return withMetadata(period, totals);
};

export const getAdminDashboardTrends = async (query) => {
  const period = getPeriod(query);
  const totals = await repository.getShipmentTrend(period);
  const days = [];
  const created = new Map(totals.created.map((row) => [String(row.day).slice(0, 10), Number(row.total)]));
  const delivered = new Map(totals.delivered.map((row) => [String(row.day).slice(0, 10), Number(row.total)]));
  for (let index = 0; index < period.days; index++) {
    const date = new Date(`${period.from}T00:00:00.000Z`);
    date.setUTCDate(date.getUTCDate() + index);
    const day = date.toISOString().slice(0, 10);
    days.push({ date: day, created: created.get(day) ?? 0, delivered: delivered.get(day) ?? 0 });
  }
  return withMetadata(period, {
    days,
    status_distribution: totals.statuses.map((row) => ({ status: row.status, total: Number(row.total) })),
    category_distribution: totals.categories.map((row) => ({ category: row.shipment_category, total: Number(row.total) })),
  });
};

export const getAdminDashboardRankings = async (query) => {
  const period = getPeriod(query);
  const data = await repository.getRankings(period);
  const locationNames = new Map(data.locations.map((location) => [location.id, location]));
  const userNames = new Map(data.users.map((user) => [user.id, user]));
  const destinationCounts = new Map(data.destinations.map((row) => [row.destination_location_id, Number(row.total)]));
  const locations = data.origins.map((row) => ({
    id: row.origin_location_id,
    name: locationNames.get(row.origin_location_id)?.name ?? 'Lokasi tidak ditemukan',
    code: locationNames.get(row.origin_location_id)?.code ?? null,
    sent: Number(row.total),
    received: destinationCounts.get(row.origin_location_id) ?? 0,
  }));
  // Lokasi yang hanya menerima juga ditampilkan jika tidak menggunakan filter asal.
  if (!period.locationId) {
    for (const row of data.destinations) {
      if (!locations.some((location) => location.id === row.destination_location_id)) {
        locations.push({ id: row.destination_location_id,
          name: locationNames.get(row.destination_location_id)?.name ?? 'Lokasi tidak ditemukan',
          code: locationNames.get(row.destination_location_id)?.code ?? null,
          sent: 0, received: Number(row.total) });
      }
    }
  }
  locations.sort((a, b) => (b.sent + b.received) - (a.sent + a.received));
  const drivers = data.completedTrips.map((row) => ({ id: row.driver_id,
    name: userNames.get(row.driver_id)?.name ?? 'User tidak ditemukan', total: Number(row.total) }))
    .sort((a, b) => b.total - a.total).slice(0, 8);
  const creators = data.creators.map((row) => ({ id: row.created_by_id,
    name: userNames.get(row.created_by_id)?.name ?? 'User tidak ditemukan', total: Number(row.total) }))
    .sort((a, b) => b.total - a.total).slice(0, 8);
  return withMetadata(period, { locations: locations.slice(0, 8), drivers, creators });
};

export const getAdminDashboardAlerts = async (query) => {
  const period = getPeriod(query);
  const data = await repository.getOperationalAlerts({ locationId: period.locationId, now: new Date() });
  return withMetadata(period, { ...data,
    thresholds: { shipment_hours: 48, box_hours: 24, trip_hours: 24 },
    note: 'Indikator perhatian berdasarkan waktu pembaruan/status; bukan SLA resmi.' });
};

export const getAdminDashboardRecent = async (query) => {
  const period = getPeriod(query);
  const data = await repository.getRecentActivities(period);
  return withMetadata(period, { ...data, audit_is_global: !period.locationId });
};
