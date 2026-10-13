import sequelize from '#config/db.config';
import * as courierBagRepository from '#modules/courier-bag/courier-bag.repository';
import * as deliveryProofRepository from '#modules/delivery-proof/delivery-proof.repository';
import * as imageManagementRepository from '#modules/image-management/image-management.repository';
import * as shipmentRepository from '#modules/shipment/shipment.repository';
import * as shipmentTrackingRepository from '#modules/shipment-tracking/shipment-tracking.repository';
import { IMAGE_SOURCE_TYPE } from '#modules/upload/upload.constant';
import { uploadImagesService } from '#modules/upload/upload.service';
import * as userRepository from '#modules/user/user.repository';
import {
  COURIER_BAG_STATUS,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT,
} from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';

export const acceptCourierShipmentService = async (courierId, shipmentId) => {
  return sequelize.transaction(async (transaction) => {
    const shipment = await shipmentRepository.findShipmentByIdForUpdate(
      shipmentId,
      transaction
    );

    if (!shipment) {
      throw new AppError('Kiriman tidak ditemukan', 404);
    }

    const activeBagRows = await courierBagRepository.findActiveByShipmentIdsForUpdate(
      [shipment.id],
      transaction
    );

    if (activeBagRows.length === 0) {
      throw new AppError('Kiriman belum ditugaskan kepada kurir', 409);
    }

    const courierBag = activeBagRows[0];

    if (courierBag.courier_id !== courierId) {
      throw new AppError('Kiriman ini ditugaskan kepada kurir lain', 403);
    }

    if (courierBag.status !== COURIER_BAG_STATUS.ASSIGNED) {
      throw new AppError(
        `Kiriman tidak dapat diterima karena status kurir saat ini ${courierBag.status}`,
        409
      );
    }

    if (shipment.status !== SHIPMENT_STATUS.AT_DESTINATION) {
      throw new AppError(
        `Kiriman tidak dapat diterima karena status shipment saat ini ${shipment.status}`,
        409
      );
    }

    if (shipment.current_location_id !== shipment.destination_location_id) {
      throw new AppError('Kiriman belum berada di lokasi tujuan', 409);
    }

    if (shipment.current_box_id !== null) {
      throw new AppError('Kiriman masih berada di dalam box', 409);
    }

    if (shipment.current_driver_trip_id !== null) {
      throw new AppError('Kiriman masih terhubung dengan perjalanan driver', 409);
    }

    const acceptedAt = new Date();
    const [updatedCount] = await courierBagRepository.acceptAssignedShipment(
      courierBag.id,
      courierId,
      shipment.id,
      acceptedAt,
      transaction
    );

    if (updatedCount !== 1) {
      throw new AppError('Kiriman gagal diterima oleh kurir', 409);
    }

    return {
      shipment: {
        id: shipment.id,
        code: shipment.code,
        status: shipment.status,
      },
      courier_bag: {
        id: courierBag.id,
        status: COURIER_BAG_STATUS.ACCEPTED,
        accepted_at: acceptedAt,
      },
    };
  });
};

export const startCourierShipmentDeliveryService = async (courierId, shipmentId) => {
  return sequelize.transaction(async (transaction) => {
    const shipment = await shipmentRepository.findShipmentByIdForUpdate(
      shipmentId,
      transaction
    );

    if (!shipment) {
      throw new AppError('Kiriman tidak ditemukan', 404);
    }

    const activeBagRows = await courierBagRepository.findActiveByShipmentIdsForUpdate(
      [shipment.id],
      transaction
    );

    if (activeBagRows.length === 0) {
      throw new AppError('Kiriman tidak ditemukan dalam tugas kurir aktif', 409);
    }

    const courierBag = activeBagRows[0];

    if (courierBag.courier_id !== courierId) {
      throw new AppError('Kiriman ini ditugaskan kepada kurir lain', 403);
    }

    if (courierBag.status !== COURIER_BAG_STATUS.ACCEPTED) {
      throw new AppError(
        `Pengantaran tidak dapat dimulai karena status kurir saat ini ${courierBag.status}`,
        409
      );
    }

    if (shipment.status !== SHIPMENT_STATUS.AT_DESTINATION) {
      throw new AppError(
        `Pengantaran tidak dapat dimulai karena status shipment saat ini ${shipment.status}`,
        409
      );
    }

    if (shipment.current_location_id !== shipment.destination_location_id) {
      throw new AppError('Kiriman belum berada di lokasi tujuan', 409);
    }

    if (shipment.current_box_id !== null) {
      throw new AppError('Kiriman masih berada di dalam box', 409);
    }

    if (shipment.current_driver_trip_id !== null) {
      throw new AppError('Kiriman masih terhubung dengan perjalanan driver', 409);
    }

    const deliveringAt = new Date();
    const [updatedCount] = await courierBagRepository.startAcceptedShipmentDelivery(
      courierBag.id,
      courierId,
      shipment.id,
      deliveringAt,
      transaction
    );

    if (updatedCount !== 1) {
      throw new AppError('Pengantaran kiriman gagal dimulai', 409);
    }

    return {
      shipment: {
        id: shipment.id,
        code: shipment.code,
        status: shipment.status,
      },
      courier_bag: {
        id: courierBag.id,
        status: COURIER_BAG_STATUS.DELIVERING,
        accepted_at: courierBag.accepted_at,
        delivering_at: deliveringAt,
      },
    };
  });
};

export const deliverCourierShipmentService = async ({
  courierId,
  shipmentId,
  payload,
  files,
}) => {
  if (!Array.isArray(files) || files.length !== 1) {
    throw new AppError('Bukti penyerahan wajib berupa tepat satu gambar', 400);
  }

  if (files[0].fieldname !== 'proof') {
    throw new AppError('Field gambar harus menggunakan nama proof', 400);
  }

  const uploadedImages = await uploadImagesService({
    files,
    sourceType: IMAGE_SOURCE_TYPE.DELIVERY_PROOF,
    uploadedById: courierId,
  });
  const image = uploadedImages.proof;

  if (!image) {
    throw new AppError('Bukti penyerahan gagal disimpan', 502);
  }

  return sequelize.transaction(async (transaction) => {
    const shipment = await shipmentRepository.findShipmentByIdForUpdate(
      shipmentId,
      transaction
    );

    if (!shipment) {
      throw new AppError('Kiriman tidak ditemukan', 404);
    }

    const activeBagRows = await courierBagRepository.findActiveByShipmentIdsForUpdate(
      [shipment.id],
      transaction
    );

    if (activeBagRows.length === 0) {
      throw new AppError('Kiriman tidak ditemukan dalam tugas kurir aktif', 409);
    }

    const courierBag = activeBagRows[0];

    if (courierBag.courier_id !== courierId) {
      throw new AppError('Kiriman ini ditugaskan kepada kurir lain', 403);
    }

    if (courierBag.status !== COURIER_BAG_STATUS.DELIVERING) {
      throw new AppError(
        `Kiriman tidak dapat diserahkan karena status kurir saat ini ${courierBag.status}`,
        409
      );
    }

    if (shipment.status !== SHIPMENT_STATUS.AT_DESTINATION) {
      throw new AppError(
        `Kiriman tidak dapat diserahkan karena status shipment saat ini ${shipment.status}`,
        409
      );
    }

    if (shipment.current_location_id !== shipment.destination_location_id) {
      throw new AppError('Kiriman belum berada di lokasi tujuan', 409);
    }

    if (shipment.current_box_id !== null) {
      throw new AppError('Kiriman masih berada di dalam box', 409);
    }

    if (shipment.current_driver_trip_id !== null) {
      throw new AppError('Kiriman masih terhubung dengan perjalanan driver', 409);
    }

    if (shipment.confirmed_at !== null || shipment.completed_at !== null) {
      throw new AppError('Kiriman sudah diselesaikan', 409);
    }

    const deliveredAt = new Date();
    const [updatedBagCount] = await courierBagRepository.completeDeliveringShipment(
      courierBag.id,
      courierId,
      shipment.id,
      deliveredAt,
      transaction
    );

    if (updatedBagCount !== 1) {
      throw new AppError('Penyerahan kiriman gagal diselesaikan', 409);
    }

    const deliveryProof = await deliveryProofRepository.createDeliveryProof(
      {
        shipmentId: shipment.id,
        uploadedById: courierId,
        fileUrl: image.image_url,
        notes: payload.notes ?? null,
      },
      transaction
    );
    const attachedCount = await imageManagementRepository.attachImageToSource({
      imageId: image.image_management_id,
      sourceType: IMAGE_SOURCE_TYPE.DELIVERY_PROOF,
      sourceRowId: deliveryProof.id,
      userId: courierId,
      transaction,
    });

    if (attachedCount !== 1) {
      throw new AppError('Bukti penyerahan gagal disimpan', 409);
    }

    await shipmentTrackingRepository.createShipmentTracking(
      {
        shipment_id: shipment.id,
        box_id: null,
        driver_trip_id: null,
        location_id: shipment.destination_location_id,
        from_location_id: null,
        to_location_id: null,
        actor_id: courierId,
        event_type: SHIPMENT_TRACKING_EVENT.HANDED_TO_RECIPIENT,
        shipment_status: SHIPMENT_STATUS.AT_DESTINATION,
        title: 'Kiriman diserahkan kepada penerima',
        description: 'Kurir internal telah menyerahkan kiriman kepada penerima.',
        metadata: {
          courier_id: courierId,
          courier_bag_id: courierBag.id,
        },
      },
      transaction
    );

    return {
      shipment: {
        id: shipment.id,
        code: shipment.code,
        status: SHIPMENT_STATUS.AT_DESTINATION,
      },
      courier_bag: {
        id: courierBag.id,
        status: COURIER_BAG_STATUS.DELIVERED,
        accepted_at: courierBag.accepted_at,
        delivering_at: courierBag.delivering_at,
        delivered_at: deliveredAt,
        removed_at: deliveredAt,
      },
      delivery_proof: {
        id: deliveryProof.id,
        file_url: deliveryProof.file_url,
      },
      next_step: {
        actor: 'recipient',
        title: 'Konfirmasi penerimaan',
      },
    };
  });
};

export const getCourierManualTakeOptionsService = async (courierId) => {
  const courier = await userRepository.findById(courierId);

  if (!courier) {
    throw new AppError('Kurir tidak ditemukan', 404);
  }

  if (!courier.default_location_id) {
    throw new AppError('Lokasi akun kurir belum tersedia', 400);
  }

  const shipments = await shipmentRepository.findCourierManualTakeOptions(
    courier.default_location_id
  );

  if (shipments.length === 0) {
    return {
      location_id: courier.default_location_id,
      total: 0,
      shipments: [],
    };
  }

  const shipmentIds = shipments.map((shipment) => shipment.id);
  const activeBagRows = await courierBagRepository.findActiveByShipmentIds(shipmentIds);
  const unavailableShipmentIds = new Set(activeBagRows.map((row) => row.shipment_id));
  const availableShipments = shipments.filter(
    (shipment) => !unavailableShipmentIds.has(shipment.id)
  );

  return {
    location_id: courier.default_location_id,
    total: availableShipments.length,
    shipments: availableShipments.map((shipment) => ({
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
      item_count: shipment.items?.length ?? 0,
      items: (shipment.items ?? []).map((item) => ({
        id: item.id,
        name: item.item_name,
        quantity: item.quantity,
      })),
      created_at: shipment.created_at,
    })),
  };
};

export const manualTakeCourierShipmentsService = async (courierId, payload) => {
  return sequelize.transaction(async (transaction) => {
    const courier = await userRepository.findById(courierId);

    if (!courier) {
      throw new AppError('Kurir tidak ditemukan', 404);
    }

    if (!courier.default_location_id) {
      throw new AppError('Lokasi akun kurir belum tersedia', 400);
    }

    const shipments = await shipmentRepository.findShipmentsByIdsForUpdate(
      payload.shipment_ids,
      transaction
    );

    if (shipments.length !== payload.shipment_ids.length) {
      throw new AppError('Satu atau lebih shipment tidak ditemukan', 404);
    }

    const activeBagRows = await courierBagRepository.findActiveByShipmentIdsForUpdate(
      payload.shipment_ids,
      transaction
    );

    if (activeBagRows.length > 0) {
      const activeShipment = shipments.find(
        (shipment) => shipment.id === activeBagRows[0].shipment_id
      );

      throw new AppError(
        `Shipment ${activeShipment?.code ?? activeBagRows[0].shipment_id} sudah berada dalam tugas kurir`,
        409
      );
    }

    for (const shipment of shipments) {
      if (shipment.status !== SHIPMENT_STATUS.AT_DESTINATION) {
        throw new AppError(
          `Shipment ${shipment.code} tidak dapat diambil karena status saat ini ${shipment.status}`,
          409
        );
      }

      if (shipment.current_location_id !== courier.default_location_id) {
        throw new AppError(`Shipment ${shipment.code} tidak berada di lokasi kurir`, 409);
      }

      if (shipment.destination_location_id !== courier.default_location_id) {
        throw new AppError(
          `Shipment ${shipment.code} bukan kiriman tujuan lokasi kurir`,
          409
        );
      }

      if (shipment.current_box_id !== null) {
        throw new AppError(`Shipment ${shipment.code} masih berada di dalam box`, 409);
      }

      if (shipment.current_driver_trip_id !== null) {
        throw new AppError(
          `Shipment ${shipment.code} masih berada dalam perjalanan driver`,
          409
        );
      }

      if (shipment.confirmed_at || shipment.completed_at) {
        throw new AppError(`Shipment ${shipment.code} sudah diselesaikan`, 409);
      }
    }

    const acceptedAt = new Date();
    const courierBags = await courierBagRepository.bulkAcceptShipmentsByCourier(
      courierId,
      payload.shipment_ids,
      acceptedAt,
      transaction
    );

    if (courierBags.length !== shipments.length) {
      throw new AppError('Satu atau lebih shipment gagal diambil oleh kurir', 409);
    }

    const trackingRows = shipments.map((shipment) => ({
      shipment_id: shipment.id,
      box_id: null,
      driver_trip_id: null,
      location_id: shipment.current_location_id,
      from_location_id: null,
      to_location_id: null,
      actor_id: courierId,
      event_type: SHIPMENT_TRACKING_EVENT.INTERNAL_COURIER_ASSIGNED,
      shipment_status: SHIPMENT_STATUS.AT_DESTINATION,
      title: 'Kiriman diambil kurir internal',
      description: 'Kurir internal mengambil kiriman untuk diteruskan kepada penerima.',
      metadata: {
        courier_id: courierId,
        manual_take: true,
      },
    }));

    await shipmentTrackingRepository.bulkCreateShipmentTracking(trackingRows, transaction);

    return {
      accepted_count: shipments.length,
      accepted_at: acceptedAt,
      shipments: shipments.map((shipment) => ({
        id: shipment.id,
        code: shipment.code,
        status: shipment.status,
        courier_status: COURIER_BAG_STATUS.ACCEPTED,
      })),
    };
  });
};

export const getCourierOptionsService = async (userId) => {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }
  if (!user.default_location_id) {
    throw new AppError('Lokasi akun PIC belum tersedia', 400);
  }

  const couriers = await userRepository.findActiveCouriersByLocationId(
    user.default_location_id
  );

  return {
    location_id: user.default_location_id,
    total: couriers.length,
    couriers: couriers.map((courier) => ({
      id: courier.id,
      name: courier.name,
      phone: courier.phone,
    })),
  };
};
