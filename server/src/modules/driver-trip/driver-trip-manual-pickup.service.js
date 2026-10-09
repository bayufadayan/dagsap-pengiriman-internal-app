import sequelize from '#config/db.config';
import * as boxRepository from '#modules/box/box.repository';
import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import { generateTripCode } from '#modules/code-sequence/code-sequence.service';
import * as driverTripRepository from '#modules/driver-trip/driver-trip.repository';
import * as locationRepository from '#modules/location/location.repository';
import * as shipmentRepository from '#modules/shipment/shipment.repository';
import * as userRepository from '#modules/user/user.repository';
import {
  BOXES_STATUS,
  OPERATION_MODE,
  PICKUP_METHOD,
  ROLE,
  SHIPMENT_STATUS,
  TRIP_STATUS,
} from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';
import { getOperationalDate } from '#shared/utils/operational-date';

export const getManualPickupOptionsService = async (authUser) => {
  const driver = await userRepository.findById(authUser.id);

  if (!driver || !driver.is_active) {
    throw new AppError('Akun driver tidak ditemukan atau tidak aktif', 404);
  }

  if (!driver.default_location_id) {
    throw new AppError('Driver belum memiliki lokasi', 409);
  }

  const originLocation = await locationRepository.findById(driver.default_location_id, {
    attributes: ['id', 'code', 'name', 'operation_mode', 'pickup_method', 'is_active'],
  });

  if (!originLocation || !originLocation.is_active) {
    throw new AppError('Lokasi driver tidak ditemukan atau tidak aktif', 409);
  }

  if (originLocation.pickup_method !== PICKUP_METHOD.DRIVER_SELF_SERVICE) {
    throw new AppError(
      'Lokasi ini tidak menggunakan metode pickup mandiri oleh driver',
      409
    );
  }

  const activeTrip = await driverTripRepository.findActiveTripByCrewMemberId(driver.id);

  if (activeTrip) {
    throw new AppError('Driver sedang bertugas pada perjalanan lain', 409);
  }

  const expectedBoxStatus =
    originLocation.operation_mode === OPERATION_MODE.STANDARD
      ? BOXES_STATUS.LOCKED
      : BOXES_STATUS.OPEN;
  const expectedShipmentStatus =
    originLocation.operation_mode === OPERATION_MODE.STANDARD
      ? SHIPMENT_STATUS.READY_FOR_PICKUP
      : SHIPMENT_STATUS.BOXED;
  const operationalDate = getOperationalDate();
  const [boxRows, destinationRows] = await Promise.all([
    boxRepository.findManualPickupBoxesByLocationId({
      locationId: originLocation.id,
      boxDate: operationalDate,
      status: expectedBoxStatus,
    }),
    locationRepository.findActiveExceptId(originLocation.id),
  ]);
  const shipmentRows = await boxShipmentRepository.findManualPickupShipmentStatesByBoxIds(
    boxRows.map((box) => box.id)
  );
  const shipmentRowsByBoxId = new Map();

  for (const row of shipmentRows) {
    const rows = shipmentRowsByBoxId.get(row.box_id);

    if (rows) {
      rows.push(row);
    } else {
      shipmentRowsByBoxId.set(row.box_id, [row]);
    }
  }

  const boxes = [];

  for (const box of boxRows) {
    const rows = shipmentRowsByBoxId.get(box.id) ?? [];
    const hasInvalidShipment = rows.some(
      (row) =>
        row.shipment.current_box_id !== box.id ||
        row.shipment.status !== expectedShipmentStatus
    );

    if (rows.length === 0 || hasInvalidShipment) {
      continue;
    }

    boxes.push({
      id: box.id,
      code: box.code,
      name: box.name,
      status: box.status,
      shipment_count: rows.length,
      destination_location: box.destinationLocation
        ? {
            id: box.destinationLocation.id,
            code: box.destinationLocation.code,
            name: box.destinationLocation.name,
          }
        : null,
    });
  }

  return {
    origin_location: {
      id: originLocation.id,
      code: originLocation.code,
      name: originLocation.name,
      operation_mode: originLocation.operation_mode,
      pickup_method: originLocation.pickup_method,
    },
    boxes,
    destinations: destinationRows.map((location) => ({
      id: location.id,
      code: location.code,
      name: location.name,
    })),
  };
};

export const createManualPickupService = async (authUser, payload) => {
  return sequelize.transaction(async (transaction) => {
    const driver = await userRepository.findActiveUserWithRolesForUpdate(
      authUser.id,
      transaction
    );
    const driverHasRole =
      driver?.role === ROLE.DRIVER ||
      driver?.userRoles?.some((item) => item.role === ROLE.DRIVER);

    if (!driver || !driverHasRole) {
      throw new AppError(
        'Driver tidak ditemukan, tidak aktif, atau tidak memiliki role driver',
        404
      );
    }

    if (!driver.default_location_id) {
      throw new AppError('Driver belum memiliki lokasi', 409);
    }

    const originLocation = await locationRepository.findById(driver.default_location_id, {
      attributes: ['id', 'code', 'name', 'operation_mode', 'pickup_method', 'is_active'],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!originLocation || !originLocation.is_active) {
      throw new AppError('Lokasi driver tidak ditemukan atau tidak aktif', 409);
    }

    if (originLocation.pickup_method !== PICKUP_METHOD.DRIVER_SELF_SERVICE) {
      throw new AppError(
        'Lokasi ini tidak menggunakan metode pickup mandiri oleh driver',
        409
      );
    }

    const activeTrip = await driverTripRepository.findActiveTripByCrewMemberId(
      driver.id,
      transaction
    );

    if (activeTrip) {
      throw new AppError('Driver sedang bertugas pada perjalanan lain', 409);
    }

    const operationalDate = getOperationalDate();
    const box = await boxRepository.findBoxByIdForUpdate(payload.box_id, transaction);

    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    if (box.location_id !== originLocation.id) {
      throw new AppError('Box tidak berasal dari lokasi driver', 409);
    }

    if (box.box_date !== operationalDate) {
      throw new AppError('Box bukan untuk tanggal operasional hari ini', 409);
    }

    if (box.picked_up_at) {
      throw new AppError('Box sudah pernah di-pickup', 409);
    }

    const existingTrip = await driverTripRepository.findDriverTripByBoxIdForUpdate(
      box.id,
      transaction
    );

    if (existingTrip) {
      throw new AppError('Box ini sudah memiliki assignment driver', 409);
    }

    const activeBoxShipments =
      await boxShipmentRepository.findActiveBoxShipmentsByBoxIdForUpdate(
        box.id,
        transaction
      );

    if (activeBoxShipments.length === 0) {
      throw new AppError('Box tidak memiliki shipment yang siap dijemput', 409);
    }

    let shipments;

    if (originLocation.operation_mode === OPERATION_MODE.STANDARD) {
      if (box.status !== BOXES_STATUS.LOCKED) {
        throw new AppError('Box standard harus berstatus locked', 409);
      }

      shipments = await shipmentRepository.findReadyForPickupShipmentsByBoxIdForUpdate(
        box.id,
        transaction
      );
    } else {
      if (box.status !== BOXES_STATUS.OPEN) {
        throw new AppError('Box PIC-less harus berstatus open', 409);
      }

      shipments = await shipmentRepository.findBoxedShipmentsByBoxIdForUpdate(
        box.id,
        transaction
      );
    }

    const shipmentById = new Map(shipments.map((shipment) => [shipment.id, shipment]));

    if (
      shipments.length === 0 ||
      activeBoxShipments.some((row) => !shipmentById.has(row.shipment_id))
    ) {
      throw new AppError('Box memiliki shipment yang belum siap dijemput', 409);
    }

    shipments = activeBoxShipments.map((row) => shipmentById.get(row.shipment_id));

    if (originLocation.operation_mode === OPERATION_MODE.PIC_LESS) {
      const [lockedBoxCount] = await boxRepository.lockBoxById(
        box.id,
        new Date(),
        transaction
      );

      if (lockedBoxCount !== 1) {
        throw new AppError('Box PIC-less gagal dikunci', 409);
      }

      const [updatedShipmentCount] = await shipmentRepository.markShipmentsReadyForPickup(
        shipments.map((shipment) => shipment.id),
        box.id,
        transaction
      );

      if (updatedShipmentCount !== shipments.length) {
        throw new AppError('Shipment PIC-less gagal disiapkan untuk pickup', 409);
      }
    }

    if (payload.to_location_id === originLocation.id) {
      throw new AppError('Lokasi tujuan tidak boleh sama dengan lokasi asal', 400);
    }

    const destinationLocation = await locationRepository.findById(payload.to_location_id, {
      attributes: ['id', 'code', 'name', 'is_active'],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!destinationLocation || !destinationLocation.is_active) {
      throw new AppError('Lokasi tujuan tidak ditemukan atau tidak aktif', 404);
    }

    if (
      box.destination_location_id &&
      box.destination_location_id !== destinationLocation.id
    ) {
      throw new AppError('Tujuan perjalanan harus sama dengan tujuan box', 409);
    }

    if (!box.destination_location_id) {
      const [updatedDestinationCount] = await boxRepository.updateBoxDetailsById(
        box.id,
        { destinationLocationId: destinationLocation.id },
        transaction
      );

      if (updatedDestinationCount !== 1) {
        throw new AppError('Tujuan box gagal diperbarui', 409);
      }
    }

    const tripCode = await generateTripCode(
      originLocation,
      destinationLocation,
      transaction,
      operationalDate
    );
    const driverTrip = await driverTripRepository.createAssignedDriverTrip(
      {
        code: tripCode,
        driver_id: driver.id,
        kenek_id: null,
        box_id: box.id,
        from_location_id: originLocation.id,
        to_location_id: destinationLocation.id,
      },
      transaction
    );
    const [updatedBoxCount] = await boxRepository.markBoxAssignedById(box.id, transaction);

    if (updatedBoxCount !== 1) {
      throw new AppError('Box gagal ditugaskan ke driver', 409);
    }

    return {
      trip: {
        id: driverTrip.id,
        code: driverTrip.code,
        status: TRIP_STATUS.ASSIGNED,
        from_location: {
          id: originLocation.id,
          code: originLocation.code,
          name: originLocation.name,
        },
        to_location: {
          id: destinationLocation.id,
          code: destinationLocation.code,
          name: destinationLocation.name,
        },
      },
      box: {
        id: box.id,
        code: box.code,
        status: BOXES_STATUS.ASSIGNED,
      },
      shipment_count: shipments.length,
      shipments: shipments.map((shipment) => ({
        id: shipment.id,
        code: shipment.code,
      })),
    };
  });
};
