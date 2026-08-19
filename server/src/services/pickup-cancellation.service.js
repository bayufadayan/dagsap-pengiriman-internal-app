import db from '#database/models/index';
import {
  BOXES_STATUS,
  DRIVER_TRIP_STATUS,
  PICKUP_ASSIGNMENT_MODE,
  PICKUP_CANCELLATION_STATUS,
  ROLE,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT_TYPE,
} from '#constants/enums.constants';
import { AppError } from '#errors/app.error';

const {
  sequelize,
  PickupCancellationRequest,
  DriverTrip,
  Location,
  User,
  Box,
  BoxShipment,
  Shipment,
  ShipmentTracking,
} = db;

const requestInclude = [
  {
    model: DriverTrip,
    as: 'driverTrip',
    attributes: ['id', 'code', 'status', 'driver_id', 'box_id'],
    required: false,
  },
  {
    model: Box,
    as: 'box',
    attributes: ['id', 'code', 'name', 'status', 'location_id', 'box_date'],
  },
  {
    model: User,
    as: 'driver',
    attributes: ['id', 'employee_id', 'name', 'phone'],
  },
  {
    model: User,
    as: 'reviewedBy',
    attributes: ['id', 'employee_id', 'name'],
    required: false,
  },
  {
    model: Location,
    as: 'originLocation',
    attributes: ['id', 'name', 'code', 'pickup_assignment_mode'],
  },
];

const getRequestById = async (id) => {
  return PickupCancellationRequest.findByPk(id, { include: requestInclude });
};

export const requestPickupCancellationService = async (tripId, actor, payload) => {
  if (actor?.role !== ROLE.DRIVER) {
    throw new AppError('Hanya driver yang dapat mengajukan pembatalan pickup', 403);
  }

  const requestId = await sequelize.transaction(async (transaction) => {
    const driverTrip = await DriverTrip.findByPk(tripId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!driverTrip) {
      throw new AppError('Trip driver tidak ditemukan', 404);
    }

    if (driverTrip.driver_id !== actor.id) {
      throw new AppError('Anda hanya dapat membatalkan pickup yang ditugaskan kepada Anda', 403);
    }

    if (
      driverTrip.status !== DRIVER_TRIP_STATUS.DEPARTED ||
      !driverTrip.departed_at ||
      driverTrip.arrived_at
    ) {
      throw new AppError('Pembatalan hanya dapat diajukan setelah pickup dan sebelum tiba di tujuan', 409);
    }

    const originLocation = await Location.findByPk(driverTrip.from_location_id, {
      attributes: ['id', 'pickup_assignment_mode'],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!originLocation) {
      throw new AppError('Lokasi asal trip tidak ditemukan', 404);
    }

    if (originLocation.pickup_assignment_mode !== PICKUP_ASSIGNMENT_MODE.PIC_ASSIGNED) {
      throw new AppError('Lokasi pickup tidak menggunakan assignment oleh PIC', 409);
    }

    const pendingRequest = await PickupCancellationRequest.findOne({
      where: {
        driver_trip_id: driverTrip.id,
        status: PICKUP_CANCELLATION_STATUS.PENDING,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (pendingRequest) {
      throw new AppError('Pengajuan pembatalan pickup masih menunggu keputusan PIC', 409);
    }

    const request = await PickupCancellationRequest.create(
      {
        driver_trip_id: driverTrip.id,
        trip_code: driverTrip.code,
        box_id: driverTrip.box_id,
        driver_id: driverTrip.driver_id,
        origin_location_id: driverTrip.from_location_id,
        requested_by_id: actor.id,
        reason: payload.reason,
        status: PICKUP_CANCELLATION_STATUS.PENDING,
        requested_at: new Date(),
      },
      { transaction }
    );

    return request.id;
  });

  return getRequestById(requestId);
};

export const reviewPickupCancellationService = async (requestId, actor, payload) => {
  if (![ROLE.PIC, ROLE.SUPER_ADMIN].includes(actor?.role)) {
    throw new AppError('Anda tidak berhak meninjau pembatalan pickup', 403);
  }

  await sequelize.transaction(async (transaction) => {
    const requestReference = await PickupCancellationRequest.findByPk(requestId, {
      attributes: ['id', 'driver_trip_id'],
      transaction,
    });

    if (!requestReference) {
      throw new AppError('Pengajuan pembatalan pickup tidak ditemukan', 404);
    }

    const driverTrip = requestReference.driver_trip_id
      ? await DriverTrip.findByPk(requestReference.driver_trip_id, {
          transaction,
          lock: transaction.LOCK.UPDATE,
        })
      : null;

    const request = await PickupCancellationRequest.findByPk(requestId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (request.status !== PICKUP_CANCELLATION_STATUS.PENDING) {
      throw new AppError('Pengajuan pembatalan pickup sudah ditinjau', 409);
    }

    if (actor.role === ROLE.PIC) {
      const pic = await User.findByPk(actor.id, {
        attributes: ['id', 'default_location_id', 'is_active'],
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!pic?.is_active || !pic.default_location_id) {
        throw new AppError('PIC belum memiliki lokasi default yang aktif', 400);
      }

      if (pic.default_location_id !== request.origin_location_id) {
        throw new AppError('PIC hanya dapat meninjau pengajuan dari lokasinya', 403);
      }
    }

    const now = new Date();

    if (payload.decision === PICKUP_CANCELLATION_STATUS.APPROVED) {
      if (!driverTrip) {
        throw new AppError('Assignment pickup sudah tidak tersedia', 409);
      }

      if (
        driverTrip.status !== DRIVER_TRIP_STATUS.DEPARTED ||
        !driverTrip.departed_at ||
        driverTrip.arrived_at ||
        driverTrip.driver_id !== request.driver_id ||
        driverTrip.box_id !== request.box_id
      ) {
        throw new AppError('Assignment pickup sudah berubah dan tidak dapat dibatalkan', 409);
      }

      await request.update(
        {
          status: PICKUP_CANCELLATION_STATUS.APPROVED,
          reviewed_by_id: actor.id,
          review_notes: payload.review_notes ?? null,
          reviewed_at: now,
        },
        { transaction }
      );

      const box = await Box.findByPk(request.box_id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!box) {
        throw new AppError('Box pickup tidak ditemukan', 404);
      }

      const activeBoxShipments = await BoxShipment.findAll({
        where: { box_id: box.id, removed_at: null },
        include: [
          {
            model: Shipment,
            as: 'shipment',
            required: true,
          },
        ],
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      const invalidShipment = activeBoxShipments.find(
        (item) => item.shipment?.current_driver_trip_id !== driverTrip.id
      );

      if (invalidShipment) {
        throw new AppError('Data shipment pickup sudah berubah dan tidak dapat dikembalikan', 409);
      }

      await box.update(
        {
          status: BOXES_STATUS.LOCKED,
          picked_up_at: null,
        },
        { transaction }
      );

      for (const boxShipment of activeBoxShipments) {
        const shipment = boxShipment.shipment;

        await shipment.update(
          {
            current_driver_trip_id: null,
            current_location_id: driverTrip.from_location_id,
            status: SHIPMENT_STATUS.READY_FOR_PICKUP,
          },
          { transaction }
        );

        await ShipmentTracking.create(
          {
            shipment_id: shipment.id,
            box_id: box.id,
            driver_trip_id: driverTrip.id,
            location_id: driverTrip.from_location_id,
            from_location_id: driverTrip.from_location_id,
            to_location_id: driverTrip.to_location_id,
            actor_id: actor.id,
            event_type: SHIPMENT_TRACKING_EVENT_TYPE.STATUS_CHANGED,
            shipment_status: SHIPMENT_STATUS.READY_FOR_PICKUP,
            notes: `Pickup ${driverTrip.code} dibatalkan oleh PIC dan box dikembalikan untuk assignment ulang`,
            metadata: {
              action: 'pickup_cancellation_approved',
              cancellation_request_id: request.id,
              previous_driver_id: driverTrip.driver_id,
              driver_trip_code: driverTrip.code,
              box_code: box.code,
            },
          },
          { transaction }
        );
      }

      await driverTrip.destroy({ transaction });
      return;
    }

    await request.update(
      {
        status: PICKUP_CANCELLATION_STATUS.REJECTED,
        reviewed_by_id: actor.id,
        review_notes: payload.review_notes ?? null,
        reviewed_at: now,
      },
      { transaction }
    );
  });

  return getRequestById(requestId);
};
