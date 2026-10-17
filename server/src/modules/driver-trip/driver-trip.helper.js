import * as boxRepository from '#modules/box/box.repository';
import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import {
  generatePicLessBoxData,
  getPicLessBoxCodePrefix,
} from '#modules/code-sequence/code-sequence.service';
import * as driverTripRepository from '#modules/driver-trip/driver-trip.repository';
import * as pickupCancellationRequestRepository from '#modules/pickup-cancellation-request/pickup-cancellation-request.repository';
import * as shipmentRepository from '#modules/shipment/shipment.repository';
import {
  BOXES_STATUS,
  SHIPMENT_STATUS,
  TRIP_STATUS,
} from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';

export const validateShipmentForPickup = (shipment, trip, box) => {
  if (shipment.current_box_id !== box.id) {
    throw new AppError(`Shipment ${shipment.code} tidak berada di box ini`, 409);
  }

  if (shipment.current_driver_trip_id !== null) {
    throw new AppError(`Shipment ${shipment.code} sudah terhubung ke perjalanan`, 409);
  }

  if (shipment.current_location_id !== trip.from_location_id) {
    throw new AppError(`Shipment ${shipment.code} tidak berada di lokasi asal`, 409);
  }

  if (shipment.status !== SHIPMENT_STATUS.READY_FOR_PICKUP) {
    throw new AppError(
      `Shipment ${shipment.code} tidak dapat dibawa karena status saat ini ${shipment.status}`,
      409
    );
  }
};

export const findOrCreateReplacementBox = async (
  originLocation,
  shipmentCategory,
  operationalDate,
  transaction
) => {
  const codePrefix = getPicLessBoxCodePrefix(
    originLocation,
    shipmentCategory,
    operationalDate
  );
  let replacementBox = await boxRepository.findOpenPicLessBox({
    locationId: originLocation.id,
    boxDate: operationalDate,
    codePrefix,
    transaction,
  });

  if (!replacementBox) {
    const boxData = await generatePicLessBoxData(
      originLocation,
      shipmentCategory,
      transaction,
      operationalDate
    );

    replacementBox = await boxRepository.createPicLessBox({
      code: boxData.code,
      name: boxData.name,
      locationId: originLocation.id,
      boxDate: boxData.boxDate,
      transaction,
    });
  }

  return replacementBox;
};

export const validateProofFiles = (files) => {
  if (!Array.isArray(files) || files.length === 0) {
    throw new AppError('Foto bukti wajib diunggah melalui field proof', 400);
  }

  if (files.length !== 1) {
    throw new AppError('Hanya satu foto bukti yang dapat diunggah', 400);
  }

  if (files[0].fieldname !== 'proof') {
    throw new AppError('Field file harus bernama proof', 400);
  }
};

export const loadAndValidateArrivalContext = async ({
  authUser,
  tripId,
  shipmentIds,
  transaction,
}) => {
  const trip = transaction
    ? await driverTripRepository.findDriverTripByIdForUpdate(tripId, transaction)
    : await driverTripRepository.findDriverTripById(tripId);

  if (!trip) {
    throw new AppError('Perjalanan tidak ditemukan', 404);
  }

  if (trip.status !== TRIP_STATUS.DEPARTED) {
    throw new AppError('Perjalanan belum berangkat atau sudah selesai', 409);
  }

  if (trip.arrived_at) {
    throw new AppError('Perjalanan sudah tiba di lokasi tujuan', 409);
  }

  if (!trip.to_location_id) {
    throw new AppError('Lokasi tujuan perjalanan tidak tersedia', 409);
  }

  if (trip.driver_id !== authUser.id && trip.kenek_id !== authUser.id) {
    throw new AppError('Anda tidak ditugaskan pada perjalanan ini', 403);
  }

  const box = transaction
    ? await boxRepository.findBoxByIdForUpdate(trip.box_id, transaction)
    : await boxRepository.findBoxShipmentContextById(trip.box_id);

  if (!box) {
    throw new AppError('Box perjalanan tidak ditemukan', 404);
  }

  if (box.status !== BOXES_STATUS.PICKED_UP) {
    throw new AppError('Box belum dipickup atau sudah selesai', 409);
  }

  const pendingCancellation =
    await pickupCancellationRequestRepository.findPendingByDriverTripId(
      trip.id,
      transaction
    );

  if (pendingCancellation) {
    throw new AppError(
      'Perjalanan memiliki permintaan pembatalan pickup yang masih diproses',
      409
    );
  }

  const activeBoxShipments = transaction
    ? await boxShipmentRepository.findActiveBoxShipmentsByBoxIdForUpdate(
        box.id,
        transaction
      )
    : await boxShipmentRepository.findActiveBoxShipmentsByBoxId(box.id);

  if (activeBoxShipments.length === 0) {
    throw new AppError('Box tidak memiliki shipment aktif', 409);
  }

  const activeShipmentIds = activeBoxShipments.map((item) => item.shipment_id);
  const activeShipmentIdSet = new Set(activeShipmentIds);

  if (
    shipmentIds.length !== activeShipmentIds.length ||
    shipmentIds.some((shipmentId) => !activeShipmentIdSet.has(shipmentId))
  ) {
    throw new AppError('Checklist shipment harus sama dengan seluruh isi aktif box', 409);
  }

  const shipments = transaction
    ? await shipmentRepository.findShipmentsByIdsForUpdate(activeShipmentIds, transaction)
    : await shipmentRepository.findShipmentsByIds(activeShipmentIds);

  if (shipments.length !== activeShipmentIds.length) {
    throw new AppError('Data shipment aktif dalam box tidak lengkap', 409);
  }

  for (const shipment of shipments) {
    if (shipment.current_box_id !== box.id) {
      throw new AppError(`Shipment ${shipment.code} tidak berada di box ini`, 409);
    }

    if (shipment.current_driver_trip_id !== trip.id) {
      throw new AppError(
        `Shipment ${shipment.code} tidak terhubung dengan perjalanan ini`,
        409
      );
    }

    if (shipment.current_location_id !== trip.from_location_id) {
      throw new AppError(
        `Shipment ${shipment.code} tidak berada di lokasi asal perjalanan`,
        409
      );
    }

    if (shipment.status !== SHIPMENT_STATUS.ON_THE_WAY) {
      throw new AppError(
        `Shipment ${shipment.code} tidak dapat diterima karena status saat ini ${shipment.status}`,
        409
      );
    }
  }

  return {
    trip,
    box,
    shipments,
    activeBoxShipments,
  };
};
