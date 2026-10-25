import * as boxRepository from '#modules/box/box.repository';
import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import * as driverTripRepository from '#modules/driver-trip/driver-trip.repository';
import * as locationRepository from '#modules/location/location.repository';
import * as userRepository from '#modules/user/user.repository';
import {
  BOXES_STATUS,
  OPERATION_MODE,
  ROLE,
  TRIP_STATUS,
} from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';

import { mapBox, mapIncoming } from '../box.helper.js';

export const getManageBoxesService = async (userId) => {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  if (!user.default_location_id) {
    throw new AppError('Lokasi akun PIC belum tersedia', 400);
  }

  const location = await locationRepository.findById(user.default_location_id, {
    attributes: [
      'id',
      'code',
      'name',
      'operation_mode',
      'pickup_method',
      'address',
      'phone',
    ],
  });

  if (!location) {
    throw new AppError('Lokasi akun PIC tidak ditemukan', 404);
  }

  const [boxRows, activeIncomingRows, completedIncomingRows] = await Promise.all([
    boxRepository.findManageBoxesByLocationId({
      locationId: location.id,
    }),

    driverTripRepository.findActiveIncomingByLocationId(location.id),
    driverTripRepository.findCompletedIncomingByLocationId({
      locationId: location.id,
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
  const arrivedBoxes = [];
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

    if (box.status === BOXES_STATUS.ARRIVED) {
      arrivedBoxes.push(mappedBox);
      continue;
    }

    if (box.status === BOXES_STATUS.COMPLETED) {
      completedBoxes.push(mappedBox);
    }
  }

  const activeIncoming = [];
  const completedIncoming = [];
  const incomingTrips = [...activeIncomingRows, ...completedIncomingRows];

  for (const trip of incomingTrips) {
    if (trip.box.status === BOXES_STATUS.COMPLETED) {
      const shipmentCount = totalShipmentCountByBoxId[trip.box.id] ?? 0;
      completedIncoming.push(mapIncoming(trip, shipmentCount, 'completed'));
      continue;
    }

    if (
      trip.box.status === BOXES_STATUS.PICKED_UP ||
      trip.box.status === BOXES_STATUS.ARRIVED
    ) {
      const shipmentCount = activeShipmentCountByBoxId[trip.box.id] ?? 0;
      const arrivalStatus =
        trip.box.status === BOXES_STATUS.ARRIVED ? 'arrived' : 'on_the_way';
      activeIncoming.push(mapIncoming(trip, shipmentCount, arrivalStatus));
    }
  }

  return {
    location: {
      id: location.id,
      code: location.code,
      name: location.name,
      operation_mode: location.operation_mode,
      pickup_method: location.pickup_method,
      address: location.address,
      phone: location.phone,
    },
    boxes: {
      active: activeBoxes,
      picked_up: pickedUpBoxes,
      arrived: arrivedBoxes,
      completed: completedBoxes,
    },
    incoming: {
      active: activeIncoming,
      completed: completedIncoming,
    },
  };
};

export const getBoxShipmentsService = async (boxId, userId, activeOnly = true) => {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  const box = await boxRepository.findBoxShipmentContextById(boxId);
  if (!box) {
    throw new AppError('Box tidak ditemukan', 404);
  }

  const isLocationBox = box.location_id === user.default_location_id;
  const isIncomingBox =
    box.driverTrip?.to_location_id === user.default_location_id ||
    (Boolean(user.default_location_id) &&
      box.status === BOXES_STATUS.COMPLETED &&
      box.destination_location_id === user.default_location_id);
  let canAccess = isLocationBox || isIncomingBox;

  if (!canAccess) {
    const account = await userRepository.findActiveUserWithRolesById(userId);
    const isDriver =
      account?.role === ROLE.DRIVER ||
      account?.userRoles?.some((item) => item.role === ROLE.DRIVER);
    const isMyTrip =
      box.driverTrip?.driver_id === userId || box.driverTrip?.kenek_id === userId;
    const isEligibleManualBox =
      !box.driverTrip &&
      !box.picked_up_at &&
      box.location?.is_active &&
      ((box.location.operation_mode === OPERATION_MODE.STANDARD &&
        box.status === BOXES_STATUS.LOCKED) ||
        (box.location.operation_mode === OPERATION_MODE.PIC_LESS &&
          box.status === BOXES_STATUS.OPEN));

    canAccess = isDriver && (isMyTrip || isEligibleManualBox);
  }

  if (!canAccess) {
    throw new AppError('Anda tidak memiliki akses ke box ini', 403);
  }

  const boxShipmentRows = await boxShipmentRepository.findShipmentsByBoxId(
    box.id,
    activeOnly
  );

  const shipments = [];
  for (const row of boxShipmentRows) {
    const shipment = row.shipment;
    shipments.push({
      id: shipment.id,
      code: shipment.code,
      category: shipment.shipment_category,
      status: shipment.status,
      sender: {
        id: shipment.sender_id,
        name: shipment.sender_name,
      },
      recipient: {
        id: shipment.recipient_id,
        name: shipment.recipient_name,
        alias: shipment.recipient_alias,
      },
      origin_location: shipment.originLocation
        ? {
            id: shipment.originLocation.id,
            code: shipment.originLocation.code,
            name: shipment.originLocation.name,
          }
        : null,
      destination_location: shipment.destinationLocation
        ? {
            id: shipment.destinationLocation.id,
            code: shipment.destinationLocation.code,
            name: shipment.destinationLocation.name,
          }
        : null,
      item_count: shipment.items.length,
      items: shipment.items.map((item) => ({
        id: item.id,
        name: item.item_name,
        quantity: item.quantity,
        image_url: item.img_item_url,
      })),
      notes: shipment.notes,
      added_at: row.added_at,
      removed_at: row.removed_at,
    });
  }

  return {
    box: {
      id: box.id,
      code: box.code,
      name: box.name,
      status: box.status,
      location: box.location
        ? {
            id: box.location.id,
            code: box.location.code,
            name: box.location.name,
          }
        : null,
      destination_location: box.destinationLocation
        ? {
            id: box.destinationLocation.id,
            code: box.destinationLocation.code,
            name: box.destinationLocation.name,
          }
        : null,
      shipment_count: shipments.length,
    },

    shipments,
  };
};

export const getForwardBoxOptionsService = async (authUser, sourceBoxId) => {
  const user = await userRepository.findById(authUser.id);
  if (!user?.default_location_id) {
    throw new AppError('Lokasi akun PIC belum tersedia', 400);
  }

  const sourceBox = await boxRepository.findBoxShipmentContextById(sourceBoxId);
  if (!sourceBox) {
    throw new AppError('Box asal tidak ditemukan', 404);
  }

  if (sourceBox.status !== BOXES_STATUS.ARRIVED) {
    throw new AppError('Shipment hanya dapat diteruskan dari box yang sudah tiba', 409);
  }

  const sourceTrip = sourceBox.driverTrip;
  if (!sourceTrip) {
    throw new AppError('Perjalanan box asal tidak ditemukan', 404);
  }

  if (sourceTrip.status !== TRIP_STATUS.COMPLETED) {
    throw new AppError('Perjalanan box asal belum selesai', 409);
  }

  if (!sourceTrip.arrived_at) {
    throw new AppError('Box asal belum tiba di lokasi tujuan', 409);
  }

  if (!sourceTrip.to_location_id) {
    throw new AppError('Lokasi kedatangan perjalanan tidak tersedia', 409);
  }

  if (sourceTrip.to_location_id !== user.default_location_id) {
    throw new AppError('Box asal tidak tiba di lokasi akun PIC', 403);
  }

  const boxes = await boxRepository.findOpenForwardTargetBoxes(
    user.default_location_id,
    sourceBox.id
  );

  return {
    location_id: user.default_location_id,
    total: boxes.length,
    boxes: boxes.map((box) => ({
      id: box.id,
      code: box.code,
      name: box.name,
      status: box.status,
      destination_location: box.destinationLocation
        ? {
            id: box.destinationLocation.id,
            code: box.destinationLocation.code,
            name: box.destinationLocation.name,
          }
        : null,
    })),
  };
};
