import {
  BOXES_STATUS,
  CODE_PREFIX,
  CODE_SEQUENCE_TYPE,
  DRIVER_TRIP_STATUS,
  ROLE,
} from '#constants/enums.constants';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';
import {
  createBoxService,
  getBoxShipmentsService,
  lockBoxService,
  removeShipmentFromBoxService,
  scanShipmentToBoxService,
  updateBoxByIdService,
  validateActiveLocation,
} from '#services/box.service';
import { getNextCodeSequence } from '#services/code-sequence.service';
import generateCode from '#utils/code-generator';

import {
  findBoxForUpdate,
  getActiveBoxShipments,
  isFinalShipmentStatus,
} from '../driver-trip.helpers.js';
import { getDriverTripByIdService } from '../driver-trip-base.service.js';

const { sequelize, DriverTrip, User, Location, UserRole } = db;

/**
 * Functions:
 * - createDriverTripService
 * - createDriverTripPicLessService
 */

export const createDriverTripService = async (actor, payload, options = {}) => {
  const run = async (transaction) => {
    const driver = await User.findOne({
      where: {
        id: payload.driver_id,
        is_active: true,
      },
      include: [
        {
          model: UserRole,
          as: 'userRoles',
          where: {
            role: ROLE.DRIVER,
          },
        },
      ],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!driver) {
      throw new AppError(
        'Driver tidak ditemukan, tidak aktif, atau role bukan driver',
        404
      );
    }

    const box = await findBoxForUpdate(payload.box_id, transaction);

    if ([BOXES_STATUS.COMPLETED, BOXES_STATUS.CANCELLED].includes(box.status)) {
      throw new AppError(
        'Box sudah completed/cancelled dan tidak bisa dibuatkan trip',
        409
      );
    }

    if (payload.from_location_id !== box.location_id) {
      throw new AppError('Lokasi asal trip harus sama dengan lokasi box', 400);
    }

    if (payload.to_location_id === box.location_id) {
      throw new AppError(
        'Lokasi tujuan tidak boleh sama dengan lokasi asal',
        400
      );
    }

    if (
      box.destination_location_id &&
      payload.to_location_id !== box.destination_location_id
    ) {
      throw new AppError(
        'Tujuan trip harus sama dengan tujuan yang sudah ditetapkan pada box',
        409
      );
    }

    const toLocation = await Location.findOne({
      where: {
        id: payload.to_location_id,
        is_active: true,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!toLocation) {
      throw new AppError('Lokasi tujuan tidak ditemukan atau tidak aktif', 404);
    }

    const existingDriverTrip = await DriverTrip.findOne({
      where: { box_id: box.id },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (existingDriverTrip) {
      throw new AppError('Box ini sudah pernah dibuatkan trip driver', 409);
    }

    if (!box.destination_location_id) {
      await box.update(
        { destination_location_id: payload.to_location_id },
        { transaction }
      );
    }

    const activeBoxShipments = await getActiveBoxShipments(box.id, transaction);

    // Tambahan Cek Kesamaan Shipment lagi:
    const boxShipmentList = await getBoxShipmentsService(payload.box_id, {
      transaction,
    });
    const shipmentIds = boxShipmentList.box_shipments.map(
      (item) => item.shipment_id
    );
    const shipmentDriver = payload.shipments.map((item) => item.shipment_id);

    const missingShipmentIds = shipmentIds.filter(
      (id) => !shipmentDriver.includes(id)
    );
    const isIdentik =
      shipmentIds.length === shipmentDriver.length &&
      missingShipmentIds.length === 0;

    if (!isIdentik && missingShipmentIds.length > 0) {
      const reason = 'Shipment dikeluarkan oleh sistem';

      // Unloack dulu Box nya
      const openBoxPayload = {
        status: 'open',
        locked_at: null,
      };
      await updateBoxByIdService(payload.box_id, openBoxPayload, {
        transaction,
      });
      console.log('Tahap buka box berhasil');

      // Keluarkan Shipment nya
      await Promise.all(
        missingShipmentIds.map((shipmentId) =>
          removeShipmentFromBoxService(
            payload.box_id,
            actor.id,
            { shipment_id: shipmentId, reason },
            { transaction }
          )
        )
      );
      console.log('Tahap keluarkan shipment berhasil');

      // Lock lagi
      await lockBoxService(payload.box_id, actor.id, {}, { transaction });
      console.log('Box Sudah dikunci lagi');

      console.log('Shipment auto Keluar Dari Box');
    }

    console.log('Shipment AMAN DAN IDENTIK');

    if (!activeBoxShipments.length) {
      throw new AppError('Box belum memiliki shipment aktif', 400);
    }

    const hasInvalidShipment = activeBoxShipments.some((boxShipment) =>
      isFinalShipmentStatus(boxShipment.shipment.status)
    );

    if (hasInvalidShipment) {
      throw new AppError(
        'Box berisi shipment yang sudah completed/cancelled',
        409
      );
    }

    const fromLocation = await validateActiveLocation(
      payload.from_location_id,
      transaction
    );
    const operationalDate = new Date().toLocaleDateString('en-CA');
    const sequenceNumber = await getNextCodeSequence({
      entityType: CODE_SEQUENCE_TYPE.TRIP,
      locationId: fromLocation.id,
      sequenceDate: operationalDate,
      transaction,
    });
    const code = generateCode(
      CODE_PREFIX.TRIP,
      fromLocation,
      operationalDate,
      sequenceNumber
    );

    const driverTrip = await DriverTrip.create(
      {
        code,
        driver_id: payload.driver_id,
        box_id: box.id,
        from_location_id: payload.from_location_id,
        to_location_id: payload.to_location_id,
        status: DRIVER_TRIP_STATUS.PREPARING,
        departed_at: null,
        arrived_at: null,
        completed_at: null,
        notes: payload.notes || null,
      },
      { transaction }
    );

    return driverTrip.id;
  };

  const driverTripId = options.transaction
    ? await run(options.transaction)
    : await sequelize.transaction(run);

  const currentTransaction = options.transaction ? options.transaction : null;

  return getDriverTripByIdService(driverTripId, {
    transaction: currentTransaction,
  });
};

export const createDriverTripPicLessService = async (actor, payload) => {
  return await sequelize.transaction(async (transaction) => {
    const boxShipmentList = await getBoxShipmentsService(payload.box_id, {
      transaction,
    });
    const shipmentIds = boxShipmentList.box_shipments.map(
      (item) => item.shipment_id
    );
    const shipmentDriver = payload.shipments.map((item) => item.shipment_id);

    const missingShipmentIds = shipmentIds.filter(
      (id) => !shipmentDriver.includes(id)
    );

    const isIdentik =
      shipmentIds.length === shipmentDriver.length &&
      missingShipmentIds.length === 0;

    if (!isIdentik && missingShipmentIds.length > 0) {
      const reason = 'Shipment dipindahkan oleh sistem';

      await Promise.all(
        missingShipmentIds.map((shipmentId) =>
          removeShipmentFromBoxService(
            payload.box_id,
            actor.id,
            { shipment_id: shipmentId, reason },
            { transaction }
          )
        )
      );
      console.log('Tahap 1 berhasil');

      const date = new Date().toLocaleDateString('en-CA');
      const newBox = await createBoxService(
        {
          location_id: payload.from_location_id,
          box_date: date,
          notes: `Auto-generated for PIC-less flow`,
        },
        { transaction }
      );
      console.log('Tahap 2 berhasil');
      console.log('Ini box baru', newBox.box.id);

      await Promise.all(
        missingShipmentIds.map((shipmentId) =>
          scanShipmentToBoxService(
            newBox.box.id,
            actor.id,
            {
              shipment_id: shipmentId,
              notes: 'Auto-added from PIC-less flow',
            },
            { transaction }
          )
        )
      );
      console.log('Tahap 3 berhasil');
    }

    await lockBoxService(payload.box_id, actor.id, {}, { transaction });
    console.log('Tahap 4 berhasil');

    const driverTrips = await createDriverTripService(actor, payload, {
      transaction,
    });
    console.log('ini payload dari picLess', payload);
    console.log('Tahap 5 berhasil');
    return driverTrips;
  });
};
