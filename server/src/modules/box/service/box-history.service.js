import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import * as locationRepository from '#modules/location/location.repository';
import * as userRepository from '#modules/user/user.repository';
import { AppError } from '#shared/errors/app.error';
import { getHistoryPagination } from '#shared/utils/history-query';

import { mapBox } from '../box.helper.js';
import * as boxRepository from '../box.repository.js';

export const getBoxHistoryService = async (userId, query) => {
  const user = await userRepository.findById(userId);
  if (!user) throw new AppError('User tidak ditemukan', 404);
  if (!user.default_location_id) throw new AppError('Lokasi akun PIC belum tersedia', 400);

  const location = await locationRepository.findById(user.default_location_id, {
    attributes: ['id', 'code', 'name'],
  });
  if (!location) throw new AppError('Lokasi akun PIC tidak ditemukan', 404);

  const [outgoing, incoming] = await Promise.all([
    boxRepository.findBoxHistory({
      ...query,
      locationId: location.id,
      incoming: false,
      page: query.outgoing_page,
    }),
    boxRepository.findBoxHistory({
      ...query,
      locationId: location.id,
      incoming: true,
      page: query.incoming_page,
    }),
  ]);
  const boxIds = [...new Set([...outgoing.rows, ...incoming.rows].map((box) => box.id))];
  const countRows = await boxShipmentRepository.countShipmentsByBoxIds(boxIds, false);
  const counts = new Map(countRows.map((row) => [row.box_id, Number(row.shipment_count)]));
  const mapPage = (result, page) => ({
    rows: result.rows.map((box) => mapBox(box, counts.get(box.id) ?? 0)),
    pagination: getHistoryPagination(page, query.limit, result.count),
  });

  return {
    location: { id: location.id, code: location.code, name: location.name },
    outgoing: mapPage(outgoing, query.outgoing_page),
    incoming: mapPage(incoming, query.incoming_page),
  };
};
