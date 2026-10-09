import sequelize from '#config/db.config';
import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import { generateTripCode } from '#modules/code-sequence/code-sequence.service';
import * as courierBagRepository from '#modules/courier-bag/courier-bag.repository';
import * as driverAccessRepository from '#modules/driver-access/driver-access.repository';
import * as driverTripRepository from '#modules/driver-trip/driver-trip.repository';
import * as imageManagementRepository from '#modules/image-management/image-management.repository';
import * as locationRepository from '#modules/location/location.repository';
import { createLocationService } from '#modules/location/location.service';
import * as shipmentRepository from '#modules/shipment/shipment.repository';
import * as shipmentTrackingRepository from '#modules/shipment-tracking/shipment-tracking.repository';
import { IMAGE_SOURCE_TYPE } from '#modules/upload/upload.constant';
import { uploadImagesService } from '#modules/upload/upload.service';
import * as userRepository from '#modules/user/user.repository';
import {
  DRIVER_ACCESS,
  DRIVER_TRIP_TYPE,
  LOCATION_ACCESS_TYPE,
  LOCATION_TYPE,
  OPERATION_MODE,
  PICKUP_METHOD,
  ROLE,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT,
  TRIP_STATUS,
} from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';

import { validateProofFiles } from './driver-trip.helper.js';

export const executivePickupExistingService = async ({ authUser, payload, files }) => {
  validateProofFiles(files);

  const newLocationName = payload.new_location_name?.trim();
  const destinationCount =
    Number(Boolean(payload.to_location_id)) + Number(Boolean(newLocationName));

  if (destinationCount !== 1) {
    throw new AppError('Pilih tepat satu lokasi tujuan', 400);
  }

  const executiveAccess = await driverAccessRepository.findByUserIdAndAccessKey(
    authUser.id,
    DRIVER_ACCESS.EXECUTIVE_DRIVER
  );

  if (!executiveAccess) {
    throw new AppError('Anda tidak memiliki akses sebagai driver executive', 403);
  }

  const shipmentReference = await shipmentRepository.findShipmentByCode(
    payload.shipment_code
  );

  if (!shipmentReference) {
    throw new AppError('Kiriman tidak ditemukan', 404);
  }

  const shipmentState = await shipmentRepository.findShipmentById(shipmentReference.id);

  if (!shipmentState) {
    throw new AppError('Kiriman tidak ditemukan', 404);
  }

  if (
    shipmentState.status === SHIPMENT_STATUS.DELIVERED ||
    shipmentState.status === SHIPMENT_STATUS.CANCELLED ||
    shipmentState.confirmed_at ||
    shipmentState.completed_at
  ) {
    throw new AppError('Kiriman sudah selesai atau dibatalkan', 409);
  }

  if (!shipmentState.current_location_id) {
    throw new AppError('Lokasi shipment saat ini tidak diketahui', 409);
  }

  const pickupLocationState = await locationRepository.findById(
    shipmentState.current_location_id,
    { attributes: ['id', 'is_active'] }
  );

  if (!pickupLocationState || !pickupLocationState.is_active) {
    throw new AppError('Lokasi shipment saat ini tidak ditemukan atau tidak aktif', 409);
  }

  if (payload.to_location_id) {
    if (payload.to_location_id === shipmentState.current_location_id) {
      throw new AppError('Lokasi tujuan tidak boleh sama dengan lokasi pickup', 400);
    }

    const destinationState = await locationRepository.findById(payload.to_location_id, {
      attributes: ['id', 'is_active'],
    });

    if (!destinationState || !destinationState.is_active) {
      throw new AppError('Lokasi tujuan tidak ditemukan atau tidak aktif', 404);
    }
  }

  if (shipmentState.current_driver_trip_id) {
    const previousTripState = await driverTripRepository.findDriverTripById(
      shipmentState.current_driver_trip_id
    );

    if (
      previousTripState?.trip_type === DRIVER_TRIP_TYPE.EXECUTIVE &&
      previousTripState.status === TRIP_STATUS.DEPARTED
    ) {
      throw new AppError('Shipment sedang dibawa oleh driver executive lain', 409);
    }
  }

  const uploadedImages = await uploadImagesService({
    files,
    sourceType: IMAGE_SOURCE_TYPE.EXECUTIVE_PICKUP_PROOF,
    uploadedById: authUser.id,
  });
  const uploadedProof = uploadedImages.proof;

  if (!uploadedProof) {
    throw new AppError('Foto bukti pickup gagal disimpan', 502);
  }

  return sequelize.transaction(async (transaction) => {
    const driver = await userRepository.findActiveUserWithRolesForUpdate(
      authUser.id,
      transaction
    );
    const driverHasRole =
      driver?.role === ROLE.DRIVER ||
      driver?.userRoles?.some((item) => item.role === ROLE.DRIVER);

    if (!driver || !driverHasRole) {
      throw new AppError('Driver tidak ditemukan, tidak aktif, atau tidak valid', 403);
    }

    const lockedExecutiveAccess = await driverAccessRepository.findByUserIdAndAccessKey(
      driver.id,
      DRIVER_ACCESS.EXECUTIVE_DRIVER,
      transaction
    );

    if (!lockedExecutiveAccess) {
      throw new AppError('Anda tidak memiliki akses sebagai driver executive', 403);
    }

    const shipment = await shipmentRepository.findShipmentByCodeForUpdate(
      payload.shipment_code,
      transaction
    );

    if (!shipment) {
      throw new AppError('Kiriman tidak ditemukan', 404);
    }

    if (
      shipment.status === SHIPMENT_STATUS.DELIVERED ||
      shipment.status === SHIPMENT_STATUS.CANCELLED ||
      shipment.confirmed_at ||
      shipment.completed_at
    ) {
      throw new AppError('Kiriman sudah selesai atau dibatalkan', 409);
    }

    if (!shipment.current_location_id) {
      throw new AppError('Lokasi shipment saat ini tidak diketahui', 409);
    }

    const previousStatus = shipment.status;
    const previousBoxId = shipment.current_box_id;
    const previousDriverTripId = shipment.current_driver_trip_id;
    const previousDestinationLocationId = shipment.destination_location_id;

    if (previousDriverTripId) {
      const previousTrip = await driverTripRepository.findDriverTripByIdForUpdate(
        previousDriverTripId,
        transaction
      );

      if (
        previousTrip?.trip_type === DRIVER_TRIP_TYPE.EXECUTIVE &&
        previousTrip.status === TRIP_STATUS.DEPARTED
      ) {
        throw new AppError('Shipment sedang dibawa oleh driver executive lain', 409);
      }
    }

    const pickupLocation = await locationRepository.findById(shipment.current_location_id, {
      attributes: ['id', 'code', 'name', 'is_active'],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!pickupLocation || !pickupLocation.is_active) {
      throw new AppError('Lokasi shipment saat ini tidak ditemukan atau tidak aktif', 409);
    }

    let destinationLocation;

    if (payload.to_location_id) {
      if (payload.to_location_id === pickupLocation.id) {
        throw new AppError('Lokasi tujuan tidak boleh sama dengan lokasi pickup', 400);
      }

      destinationLocation = await locationRepository.findById(payload.to_location_id, {
        attributes: ['id', 'code', 'name', 'access_type', 'is_active'],
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!destinationLocation || !destinationLocation.is_active) {
        throw new AppError('Lokasi tujuan tidak ditemukan atau tidak aktif', 404);
      }
    } else {
      destinationLocation = await createLocationService({
        name: newLocationName,
        code: null,
        type: LOCATION_TYPE.OTHER,
        accessType: LOCATION_ACCESS_TYPE.EXECUTIVE,
        operationMode: OPERATION_MODE.STANDARD,
        pickupMethod: PICKUP_METHOD.DRIVER_SELF_SERVICE,
        address: null,
        phone: null,
        isActive: true,
        transaction,
      });
    }

    const now = new Date();
    const activeBoxShipments = await boxShipmentRepository.findActiveByShipmentIdForUpdate(
      shipment.id,
      transaction
    );

    for (const boxShipment of activeBoxShipments) {
      const [removedCount] = await boxShipmentRepository.markBoxShipmentRemoved(
        boxShipment.id,
        now,
        transaction
      );

      if (removedCount !== 1) {
        throw new AppError('Shipment gagal dilepaskan dari box lama', 409);
      }
    }

    const activeCourierBags = await courierBagRepository.findActiveByShipmentIdsForUpdate(
      [shipment.id],
      transaction
    );

    if (activeCourierBags.length > 0) {
      const [cancelledBagCount] = await courierBagRepository.cancelActiveByShipmentId(
        shipment.id,
        now,
        transaction
      );

      if (cancelledBagCount !== activeCourierBags.length) {
        throw new AppError('Penugasan kurir internal gagal dibatalkan', 409);
      }
    }

    const tripCode = await generateTripCode(
      pickupLocation,
      destinationLocation,
      transaction
    );
    const executiveTrip = await driverTripRepository.createExecutiveDepartedDriverTrip(
      {
        code: tripCode,
        driver_id: driver.id,
        from_location_id: pickupLocation.id,
        to_location_id: destinationLocation.id,
        departed_at: now,
        notes: payload.notes ?? null,
      },
      transaction
    );
    const [updatedShipmentCount] = await shipmentRepository.takeOverShipmentByExecutive(
      {
        id: shipment.id,
        destinationLocationId: destinationLocation.id,
        pickupLocationId: pickupLocation.id,
        executiveTripId: executiveTrip.id,
        previousBoxId,
        previousDriverTripId,
      },
      transaction
    );

    if (updatedShipmentCount !== 1) {
      throw new AppError('Shipment gagal diambil oleh driver executive', 409);
    }

    const attachedImageCount = await imageManagementRepository.attachImageToSource({
      imageId: uploadedProof.image_management_id,
      sourceType: IMAGE_SOURCE_TYPE.EXECUTIVE_PICKUP_PROOF,
      sourceRowId: shipment.id,
      userId: driver.id,
      transaction,
    });

    if (attachedImageCount !== 1) {
      throw new AppError('Foto bukti pickup gagal dihubungkan ke shipment', 409);
    }

    await shipmentTrackingRepository.createShipmentTracking(
      {
        shipment_id: shipment.id,
        box_id: null,
        driver_trip_id: executiveTrip.id,
        location_id: pickupLocation.id,
        from_location_id: pickupLocation.id,
        to_location_id: destinationLocation.id,
        actor_id: driver.id,
        event_type: SHIPMENT_TRACKING_EVENT.ON_THE_WAY,
        shipment_status: SHIPMENT_STATUS.ON_THE_WAY,
        title: 'Kiriman diambil driver executive',
        description: `Kiriman diambil oleh ${driver.name} untuk diantar langsung ke ${destinationLocation.name}.`,
        metadata: {
          executive_takeover: true,
          previous_status: previousStatus,
          previous_box_id: previousBoxId,
          previous_driver_trip_id: previousDriverTripId,
          previous_destination_location_id: previousDestinationLocationId,
        },
      },
      transaction
    );

    return {
      shipment: {
        id: shipment.id,
        code: shipment.code,
        status: SHIPMENT_STATUS.ON_THE_WAY,
      },
      trip: {
        id: executiveTrip.id,
        code: executiveTrip.code,
        trip_type: DRIVER_TRIP_TYPE.EXECUTIVE,
        status: TRIP_STATUS.DEPARTED,
        departed_at: now,
      },
      from_location: {
        id: pickupLocation.id,
        code: pickupLocation.code,
        name: pickupLocation.name,
      },
      to_location: {
        id: destinationLocation.id,
        code: destinationLocation.code,
        name: destinationLocation.name,
        access_type: destinationLocation.access_type,
      },
      pickup_proof: {
        image_url: uploadedProof.image_url,
      },
    };
  });
};
