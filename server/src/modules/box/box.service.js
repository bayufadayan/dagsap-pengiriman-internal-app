import * as boxRepository from '#modules/box/box.repository';
import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import * as driverTripRepository from '#modules/driver-trip/driver-trip.repository';
import * as locationRepository from '#modules/location/location.repository';
import * as userRepository from '#modules/user/user.repository';
import { BOXES_STATUS } from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';
import { getOperationalDate } from '#shared/utils/operational-date';

import { mapBox, mapIncoming } from './box.helper.js';

export const getManageBoxesService = async (userId) => {
  const user = await userRepository.findById(userId);

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  if (!user.default_location_id) {
    throw new AppError('Lokasi akun PIC belum tersedia', 400);
  }

  const location = await locationRepository.findById(user.default_location_id, {
    attributes: ['id', 'code', 'name', 'operation_mode', 'pickup_method'],
  });

  if (!location) {
    throw new AppError('Lokasi akun PIC tidak ditemukan', 404);
  }

  const operationalDate = getOperationalDate();

  const [boxRows, activeIncomingRows, completedIncomingRows] = await Promise.all([
    boxRepository.findManageBoxesByLocationId({
      locationId: location.id,
      operationalDate,
    }),

    driverTripRepository.findActiveIncomingByLocationId(location.id),

    driverTripRepository.findCompletedIncomingByLocationId({
      locationId: location.id,
      operationalDate,
    }),
  ]);

  const boxIds = [];

  for (const box of boxRows) {
    if (!boxIds.includes(box.id)) {
      boxIds.push(box.id);
    }
  }

  for (const trip of activeIncomingRows) {
    if (trip.box?.id && !boxIds.includes(trip.box.id)) {
      boxIds.push(trip.box.id);
    }
  }

  for (const trip of completedIncomingRows) {
    if (trip.box?.id && !boxIds.includes(trip.box.id)) {
      boxIds.push(trip.box.id);
    }
  }

  const [activeShipmentCountRows, totalShipmentCountRows] = await Promise.all([
    boxShipmentRepository.countShipmentsByBoxIds(boxIds, true),
    boxShipmentRepository.countShipmentsByBoxIds(boxIds, false),
  ]);

  const activeShipmentCountByBoxId = {};
  const totalShipmentCountByBoxId = {};

  for (const row of activeShipmentCountRows) {
    activeShipmentCountByBoxId[row.box_id] = Number(row.shipment_count);
  }

  for (const row of totalShipmentCountRows) {
    totalShipmentCountByBoxId[row.box_id] = Number(row.shipment_count);
  }

  const activeBoxes = [];
  const pickedUpBoxes = [];
  const completedBoxes = [];

  for (const box of boxRows) {
    let shipmentCount = activeShipmentCountByBoxId[box.id] ?? 0;

    if (box.status === BOXES_STATUS.COMPLETED) {
      shipmentCount = totalShipmentCountByBoxId[box.id] ?? 0;
    }

    const mappedBox = mapBox(box, shipmentCount);

    if (
      box.status === BOXES_STATUS.OPEN ||
      box.status === BOXES_STATUS.LOCKED ||
      box.status === BOXES_STATUS.ASSIGNED
    ) {
      activeBoxes.push(mappedBox);
      continue;
    }

    if (box.status === BOXES_STATUS.PICKED_UP) {
      pickedUpBoxes.push(mappedBox);
      continue;
    }

    if (box.status === BOXES_STATUS.COMPLETED) {
      completedBoxes.push(mappedBox);
    }
  }

  const activeIncoming = [];

  for (const trip of activeIncomingRows) {
    const shipmentCount = activeShipmentCountByBoxId[trip.box.id] ?? 0;

    let arrivalStatus = 'on_the_way';

    if (trip.arrived_at) {
      arrivalStatus = 'arrived';
    }

    activeIncoming.push(mapIncoming(trip, shipmentCount, arrivalStatus));
  }

  const completedIncoming = [];

  for (const trip of completedIncomingRows) {
    const shipmentCount = totalShipmentCountByBoxId[trip.box.id] ?? 0;

    completedIncoming.push(mapIncoming(trip, shipmentCount, 'completed'));
  }

  return {
    location: {
      id: location.id,
      code: location.code,
      name: location.name,
      operation_mode: location.operation_mode,
      pickup_method: location.pickup_method,
    },

    boxes: {
      active: activeBoxes,
      picked_up: pickedUpBoxes,
      completed: completedBoxes,
    },

    incoming: {
      active: activeIncoming,
      completed: completedIncoming,
    },
  };
};
