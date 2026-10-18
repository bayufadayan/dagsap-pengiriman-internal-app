import sequelize from '#config/db.config';
import * as boxRepository from '#modules/box/box.repository';
import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import { generateStandardBoxData } from '#modules/code-sequence/code-sequence.service';
import * as driverTripRepository from '#modules/driver-trip/driver-trip.repository';
import * as locationRepository from '#modules/location/location.repository';
import * as userRepository from '#modules/user/user.repository';
import { BOXES_STATUS, OPERATION_MODE, ROLE } from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';
import { getOperationalDate } from '#shared/utils/operational-date';

export const createBoxService = async (userId, payload) => {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  if (!user.default_location_id) {
    throw new AppError('Lokasi akun PIC belum tersedia', 400);
  }

  return sequelize.transaction(async (transaction) => {
    const originLocation = await locationRepository.findById(user.default_location_id, {
      transaction,
    });

    if (!originLocation) {
      throw new AppError('Lokasi akun PIC tidak ditemukan', 404);
    }

    if (!originLocation.is_active) {
      throw new AppError('Lokasi akun PIC tidak aktif', 400);
    }

    if (originLocation.operation_mode !== OPERATION_MODE.STANDARD) {
      throw new AppError(
        'Box manual hanya dapat dibuat pada lokasi dengan alur standard',
        400
      );
    }

    let destinationLocation = null;

    if (payload.destination_location_id) {
      destinationLocation = await locationRepository.findById(
        payload.destination_location_id,
        {
          transaction,
        }
      );

      if (!destinationLocation) {
        throw new AppError('Lokasi tujuan tidak ditemukan', 404);
      }

      if (!destinationLocation.is_active) {
        throw new AppError('Lokasi tujuan tidak aktif', 400);
      }

      if (originLocation.id === destinationLocation?.id) {
        throw new AppError('Lokasi tujuan box tidak boleh sama dengan lokasi asal', 400);
      }
    }

    const operationalDate = getOperationalDate();
    const boxData = await generateStandardBoxData(
      originLocation,
      transaction,
      operationalDate
    );

    const box = await boxRepository.createStandardBox({
      code: boxData.code,
      name: payload.name ?? boxData.name,
      locationId: originLocation.id,
      destinationLocationId: destinationLocation?.id ?? null,
      boxDate: boxData.boxDate,
      transaction,
    });

    return {
      id: box.id,
      code: box.code,
      name: box.name,
      box_date: box.box_date,
      status: box.status,
      shipment_count: 0,
      destination_location: destinationLocation
        ? {
            id: destinationLocation.id,
            code: destinationLocation.code,
            name: destinationLocation.name,
          }
        : null,
      created_at: box.created_at,
      updated_at: box.updated_at,
    };
  });
};

export const deleteBoxService = async (authUser, boxId, adminAudit = null) => {
  return sequelize.transaction(async (transaction) => {
    const box = await boxRepository.findBoxByIdForUpdate(boxId, transaction);

    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    const isSuperAdmin = authUser.roles.includes(ROLE.SUPER_ADMIN);

    if (!isSuperAdmin) {
      const user = await userRepository.findById(authUser.id);

      if (!user?.default_location_id) {
        throw new AppError('Lokasi akun PIC belum tersedia', 400);
      }

      if (box.location_id !== user.default_location_id) {
        throw new AppError('Anda tidak memiliki akses untuk menghapus box ini', 403);
      }
    }

    if (box.status !== BOXES_STATUS.OPEN) {
      throw new AppError('Hanya box yang masih terbuka yang dapat dihapus', 409);
    }

    const shipmentCount = await boxShipmentRepository.countBoxShipmentsByBoxId(
      box.id,
      transaction
    );

    if (shipmentCount > 0) {
      throw new AppError(
        `Box masih memiliki ${shipmentCount} shipment. Kosongkan box terlebih dahulu`,
        409
      );
    }

    const driverTrip = await driverTripRepository.findDriverTripByBoxId(
      box.id,
      transaction
    );

    if (driverTrip) {
      throw new AppError(
        'Box yang sudah memiliki perjalanan driver tidak dapat dihapus',
        409
      );
    }

    const deletedCount = await boxRepository.deleteBoxById(box.id, transaction);

    if (deletedCount !== 1) {
      throw new AppError('Box gagal dihapus', 409);
    }

    if (adminAudit) await adminAudit(transaction);

    return {
      id: box.id,
      code: box.code,
    };
  });
};

