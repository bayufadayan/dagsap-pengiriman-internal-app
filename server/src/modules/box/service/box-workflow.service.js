import sequelize from '#config/db.config';
import * as boxRepository from '#modules/box/box.repository';
import { generateTripCode } from '#modules/code-sequence/code-sequence.service';
import * as driverTripRepository from '#modules/driver-trip/driver-trip.repository';
import * as locationRepository from '#modules/location/location.repository';
import * as shipmentRepository from '#modules/shipment/shipment.repository';
import * as userRepository from '#modules/user/user.repository';
import {
  BOXES_STATUS,
  PICKUP_METHOD,
  ROLE,
  TRIP_STATUS,
} from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';

export const updateBoxDetailsService = async (authUser, boxId, payload, adminAudit = null) => {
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
        throw new AppError('Anda tidak memiliki akses untuk mengubah box ini', 403);
      }
    }

    let destinationLocation;

    if (payload.destination_location_id !== undefined) {
      if (box.status !== BOXES_STATUS.OPEN) {
        throw new AppError('Tujuan hanya dapat diubah saat box masih terbuka', 409);
      }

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

        if (box.location_id === destinationLocation.id) {
          throw new AppError('Lokasi tujuan box tidak boleh sama dengan lokasi asal', 400);
        }
      } else {
        destinationLocation = null;
      }
    }

    const [updatedCount] = await boxRepository.updateBoxDetailsById(
      box.id,
      {
        name: payload.name,
        destinationLocationId:
          payload.destination_location_id !== undefined
            ? (destinationLocation?.id ?? null)
            : undefined,
      },
      transaction
    );

    if (updatedCount !== 1) {
      throw new AppError('Box gagal diperbarui', 409);
    }

    const updatedBox = await boxRepository.findBoxDetailsById(box.id, transaction);

    if (adminAudit) await adminAudit(transaction);

    return {
      id: updatedBox.id,
      code: updatedBox.code,
      name: updatedBox.name,
      destination_location: updatedBox.destinationLocation
        ? {
            id: updatedBox.destinationLocation.id,
            code: updatedBox.destinationLocation.code,
            name: updatedBox.destinationLocation.name,
          }
        : null,
      updated_at: updatedBox.updated_at,
    };
  });
};

export const lockBoxService = async (authUser, boxId, adminAudit = null) => {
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
        throw new AppError('Anda tidak memiliki akses untuk mengubah box ini', 403);
      }
    }

    if (box.status !== BOXES_STATUS.OPEN) {
      throw new AppError('Hanya box yang masih terbuka yang dapat dikunci', 409);
    }

    const shipments = await shipmentRepository.findBoxedShipmentsByBoxIdForUpdate(
      box.id,
      transaction
    );

    if (shipments.length === 0) {
      throw new AppError('Box kosong dan belum dapat dikunci', 409);
    }

    const lockedAt = new Date();
    const [updatedBoxCount] = await boxRepository.lockBoxById(
      box.id,
      lockedAt,
      transaction
    );

    if (updatedBoxCount !== 1) {
      throw new AppError('Box gagal dikunci', 409);
    }

    const shipmentIds = shipments.map((shipment) => shipment.id);
    const [updatedShipmentCount] = await shipmentRepository.markShipmentsReadyForPickup(
      shipmentIds,
      box.id,
      transaction
    );

    if (updatedShipmentCount !== shipments.length) {
      throw new AppError('Status shipment dalam box gagal diperbarui', 409);
    }

    if (adminAudit) await adminAudit(transaction);

    return {
      id: box.id,
      code: box.code,
      status: BOXES_STATUS.LOCKED,
      locked_at: lockedAt,
      shipment_count: shipments.length,
    };
  });
};

export const unlockBoxService = async (authUser, boxId, adminAudit = null) => {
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
        throw new AppError('Anda tidak memiliki akses untuk mengubah box ini', 403);
      }
    }

    if (box.status !== BOXES_STATUS.LOCKED) {
      throw new AppError('Hanya box yang terkunci yang dapat dibuka kembali', 409);
    }

    const shipments = await shipmentRepository.findReadyForPickupShipmentsByBoxIdForUpdate(
      box.id,
      transaction
    );

    if (shipments.length === 0) {
      throw new AppError(
        'Tidak ada shipment aktif yang dapat dikembalikan ke status boxed',
        409
      );
    }

    const [updatedBoxCount] = await boxRepository.unlockBoxById(box.id, transaction);

    if (updatedBoxCount !== 1) {
      throw new AppError('Box gagal dibuka kembali', 409);
    }

    const shipmentIds = shipments.map((shipment) => shipment.id);

    const [updatedShipmentCount] = await shipmentRepository.markShipmentsBoxed(
      shipmentIds,
      box.id,
      transaction
    );

    if (updatedShipmentCount !== shipments.length) {
      throw new AppError('Status shipment dalam box gagal diperbarui', 409);
    }

    if (adminAudit) await adminAudit(transaction);

    return {
      id: box.id,
      code: box.code,
      status: BOXES_STATUS.OPEN,
      locked_at: null,
      shipment_count: shipments.length,
    };
  });
};

export const assignDriverToBoxService = async (authUser, boxId, payload, adminAudit = null) => {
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
        throw new AppError('Anda tidak memiliki akses untuk mengatur driver box ini', 403);
      }
    }

    if (box.status !== BOXES_STATUS.LOCKED) {
      throw new AppError(
        'Hanya box yang sudah dikunci yang dapat diberikan ke driver',
        409
      );
    }

    if (box.picked_up_at) {
      throw new AppError('Box sudah pernah di-pickup', 409);
    }

    const originLocation = await locationRepository.findById(box.location_id, {
      attributes: ['id', 'code', 'name', 'pickup_method', 'is_active'],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!originLocation || !originLocation.is_active) {
      throw new AppError('Lokasi asal tidak ditemukan atau tidak aktif', 409);
    }

    if (originLocation.pickup_method !== PICKUP_METHOD.PIC_ASSIGNED) {
      throw new AppError(
        'Lokasi ini tidak menggunakan metode penugasan driver oleh PIC',
        409
      );
    }

    if (!box.destination_location_id) {
      throw new AppError('Tujuan box belum ditentukan', 409);
    }

    if (payload.to_location_id !== box.destination_location_id) {
      throw new AppError('Tujuan perjalanan harus sama dengan tujuan box', 409);
    }

    if (payload.to_location_id === box.location_id) {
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

    const existingTrip = await driverTripRepository.findDriverTripByBoxIdForUpdate(
      box.id,
      transaction
    );

    if (existingTrip) {
      throw new AppError('Box ini sudah memiliki assignment driver', 409);
    }

    const shipments = await shipmentRepository.findAssignableShipmentsByBoxIdForUpdate(
      box.id,
      transaction
    );

    if (shipments.length === 0) {
      throw new AppError('Box tidak memiliki shipment yang siap dijemput', 409);
    }

    const driver = await userRepository.findActiveUserWithRolesForUpdate(
      payload.driver_id,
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

    const driverLocation = await locationRepository.findById(driver.default_location_id, {
      attributes: ['id', 'is_active'],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!driverLocation || !driverLocation.is_active) {
      throw new AppError('Lokasi driver tidak ditemukan atau tidak aktif', 409);
    }

    const activeDriverTrip = await driverTripRepository.findActiveTripByCrewMemberId(
      driver.id,
      transaction
    );

    if (activeDriverTrip) {
      throw new AppError('Driver sedang bertugas pada perjalanan lain', 409);
    }

    let kenek = null;

    if (payload.kenek_id) {
      kenek = await userRepository.findActiveUserWithRolesForUpdate(
        payload.kenek_id,
        transaction
      );

      const kenekHasRole =
        kenek?.role === ROLE.DRIVER ||
        kenek?.userRoles?.some((item) => item.role === ROLE.DRIVER);

      if (!kenek || !kenekHasRole) {
        throw new AppError(
          'Kenek tidak ditemukan, tidak aktif, atau tidak memiliki role driver',
          404
        );
      }

      if (kenek.id === driver.id) {
        throw new AppError('Driver dan kenek tidak boleh orang yang sama', 400);
      }

      if (!kenek.default_location_id) {
        throw new AppError('Kenek belum memiliki lokasi', 409);
      }

      const kenekLocation = await locationRepository.findById(kenek.default_location_id, {
        attributes: ['id', 'is_active'],
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!kenekLocation || !kenekLocation.is_active) {
        throw new AppError('Lokasi kenek tidak ditemukan atau tidak aktif', 409);
      }
    }

    const tripCode = await generateTripCode(
      originLocation,
      destinationLocation,
      transaction
    );

    const driverTrip = await driverTripRepository.createAssignedDriverTrip(
      {
        code: tripCode,

        driver_id: driver.id,
        kenek_id: kenek?.id ?? null,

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

    if (adminAudit) await adminAudit(transaction);

    return {
      trip: {
        id: driverTrip.id,
        code: driverTrip.code,
        status: TRIP_STATUS.ASSIGNED,
        driver: {
          id: driver.id,
          name: driver.name,
        },
        kenek: kenek
          ? {
              id: kenek.id,
              name: kenek.name,
            }
          : null,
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
    };
  });
};

export const cancelDriverAssignmentService = async (authUser, boxId, adminAudit = null) => {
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
        throw new AppError(
          'Anda tidak memiliki akses untuk membatalkan penugasan box ini',
          403
        );
      }
    }

    if (box.status !== BOXES_STATUS.ASSIGNED) {
      throw new AppError(
        'Hanya box yang sudah memiliki penugasan driver yang dapat dibatalkan',
        409
      );
    }

    if (box.picked_up_at) {
      throw new AppError(
        'Penugasan tidak dapat dibatalkan karena box sudah di-pickup',
        409
      );
    }
    const driverTrip = await driverTripRepository.findDriverTripByBoxIdForUpdate(
      box.id,
      transaction
    );

    if (!driverTrip) {
      throw new AppError('Data penugasan driver tidak ditemukan', 409);
    }

    if (driverTrip.status !== TRIP_STATUS.ASSIGNED) {
      throw new AppError(
        'Penugasan tidak dapat dibatalkan karena perjalanan sudah dimulai',
        409
      );
    }
    const shipments = await shipmentRepository.findAssignableShipmentsByBoxIdForUpdate(
      box.id,
      transaction
    );

    if (shipments.length === 0) {
      throw new AppError('Box tidak memiliki shipment yang siap dijemput', 409);
    }
    const deletedTripCount = await driverTripRepository.deleteAssignedDriverTripById(
      driverTrip.id,
      transaction
    );

    if (deletedTripCount !== 1) {
      throw new AppError('Penugasan driver gagal dibatalkan', 409);
    }

    const [updatedBoxCount] = await boxRepository.markBoxLockedFromAssignedById(
      box.id,
      transaction
    );

    if (updatedBoxCount !== 1) {
      throw new AppError('Status box gagal dikembalikan menjadi terkunci', 409);
    }

    if (adminAudit) await adminAudit(transaction);

    return {
      box: {
        id: box.id,
        code: box.code,
        status: BOXES_STATUS.LOCKED,
      },
      cancelled_trip: {
        id: driverTrip.id,
        code: driverTrip.code,
      },
      shipment_count: shipments.length,
    };
  });
};


