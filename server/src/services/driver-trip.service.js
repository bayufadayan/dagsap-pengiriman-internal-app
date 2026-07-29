import { Op } from 'sequelize';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';
import {
  ROLE,
  BOXES_STATUS,
  CODE_PREFIX,
  CODE_SEQUENCE_TYPE,
  DRIVER_TRIP_STATUS,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT_TYPE,
} from '#constants/enums.constants';
import { getNextCodeSequence } from '#services/code-sequence.service';
import generateCode from '#utils/code-generator';
import {
  getBoxShipmentsService,
  removeShipmentFromBoxService,
  createBoxService,
  scanShipmentToBoxService,
  updateBoxByIdService,
  lockBoxService,
  validateActiveLocation,
} from './box.service.js';

const cleanPayload = (payload = {}) => {
  return Object.fromEntries(Object.entries(payload).filter(([, value]) => value !== undefined));
};

const buildSearchWhere = (q = '', fields = []) => {
  const keyword = typeof q === 'string' ? q.trim() : '';

  if (!keyword) return {};

  return {
    [Op.or]: fields.map((field) => ({
      [field]: { [Op.like]: `%${keyword}%` },
    })),
  };
};

const safeDestroy = async (record, message) => {
  try {
    await record.destroy();
    return true;
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      throw new AppError(message, 409);
    }
    throw error;
  }
};

const {
  sequelize,
  DriverTrip,
  User,
  Box,
  Location,
  BoxShipment,
  Shipment,
  ShipmentTracking,
  UserRole,
  DeliveryProof,
} = db;

const userSafeAttributes = [
  'id',
  'employee_id',
  'name',
  'email',
  'role',
  'phone',
  'position',
  'default_location_id',
];

const locationAttributes = ['id', 'name', 'code', 'type', 'address', 'phone', 'is_active'];

const boxAttributes = [
  'id',
  'code',
  'location_id',
  'box_date',
  'status',
  'img_qrcode_url',
  'locked_at',
  'picked_up_at',
  'completed_at',
  'notes',
  'created_at',
  'updated_at',
];

const shipmentAttributes = [
  'id',
  'code',
  'sender_name',
  'recipient_name',
  'origin_location_id',
  'destination_location_id',
  'current_location_id',
  'current_box_id',
  'current_driver_trip_id',
  'status',
  'notes',
  'created_at',
  'updated_at',
];

const buildDriverTripWhere = ({
  q,
  driver_id,
  box_id,
  from_location_id,
  to_location_id,
  status,
} = {}) => {
  const where = {
    ...buildSearchWhere(q, ['code', 'notes']),
  };

  if (driver_id) where.driver_id = driver_id;
  if (box_id) where.box_id = box_id;
  if (from_location_id) where.from_location_id = from_location_id;
  if (to_location_id) where.to_location_id = to_location_id;
  if (status) where.status = status;

  return where;
};

const driverTripInclude = [
  { model: User, as: 'driver', attributes: userSafeAttributes },
  {
    model: Box,
    as: 'box',
    attributes: boxAttributes,
    include: [{ model: Location, as: 'location', attributes: locationAttributes, required: false }],
  },
  { model: Location, as: 'fromLocation', attributes: locationAttributes },
  { model: Location, as: 'toLocation', attributes: locationAttributes, required: false },
];

const driverTripDetailInclude = [
  { model: User, as: 'driver', attributes: userSafeAttributes },
  {
    model: Box,
    as: 'box',
    attributes: boxAttributes,
    include: [
      { model: Location, as: 'location', attributes: locationAttributes, required: false },
      {
        model: BoxShipment,
        as: 'boxShipments',
        required: false,
        separate: true,
        order: [
          ['removed_at', 'ASC'],
          ['added_at', 'DESC'],
        ],
        include: [
          { model: Shipment, as: 'shipment', attributes: shipmentAttributes, required: false },
          { model: User, as: 'addedBy', attributes: userSafeAttributes, required: false },
        ],
      },
    ],
  },
  { model: Location, as: 'fromLocation', attributes: locationAttributes },
  { model: Location, as: 'toLocation', attributes: locationAttributes, required: false },
  {
    model: Shipment,
    as: 'currentShipments',
    attributes: shipmentAttributes,
    required: false,
    separate: true,
    order: [['created_at', 'DESC']],
  },
];

const findDriverTripForUpdate = async (id, transaction) => {
  const driverTrip = await DriverTrip.findByPk(id, {
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (!driverTrip) {
    throw new AppError('Trip driver tidak ditemukan', 404);
  }

  return driverTrip;
};

const findBoxForUpdate = async (id, transaction) => {
  const box = await Box.findByPk(id, {
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (!box) {
    throw new AppError('Box tidak ditemukan', 404);
  }

  return box;
};

const getActiveBoxShipments = async (boxId, transaction) => {
  return BoxShipment.findAll({
    where: {
      box_id: boxId,
      removed_at: null,
    },
    include: [
      {
        model: Shipment,
        as: 'shipment',
        attributes: shipmentAttributes,
        required: true,
      },
    ],
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

// const assertActorCanCreateTrip = (actor, driverId) => {
//   if (!actor) {
//     throw new AppError('User login tidak valid', 401);
//   }

//   if (actor.role === ROLE.SUPER_ADMIN || actor.role === ROLE.PIC) return;

//   if (actor.role === ROLE.DRIVER && actor.id === driverId) return;

//   throw new AppError('Anda tidak berhak membuat trip untuk driver ini', 403);
// };

const assertActorCanOperateTrip = (driverTrip, actor) => {
  if (!actor) {
    throw new AppError('User login tidak valid', 401);
  }

  if (actor.role === ROLE.SUPER_ADMIN || actor.role === ROLE.PIC) return;

  if (actor.role === ROLE.DRIVER && actor.id === driverTrip.driver_id) return;

  throw new AppError('Anda tidak berhak memproses trip driver ini', 403);
};

const isFinalShipmentStatus = (status) => {
  return [SHIPMENT_STATUS.COMPLETED, SHIPMENT_STATUS.CANCELLED].includes(status);
};

const getShipmentArrivalStatus = () => {
  // Tidak menambah enum baru: status transit/tujuan sama-sama memakai status yang sudah ada.
  return SHIPMENT_STATUS.AT_LOCATION;
};

const getShipmentUnloadStatus = () => {
  // Setelah keluar dari box, shipment berada di lokasi saat ini.
  // Jika belum tujuan akhir, shipment nanti bisa di-scan lagi ke box berikutnya.
  return SHIPMENT_STATUS.AT_LOCATION;
};

const getArrivalEventType = (shipment, toLocationId) => {
  return shipment.destination_location_id === toLocationId
    ? SHIPMENT_TRACKING_EVENT_TYPE.ARRIVED_AT_DESTINATION
    : SHIPMENT_TRACKING_EVENT_TYPE.ARRIVED_AT_LOCATION;
};

export const searchDriverTripsService = async (query) => {
  return DriverTrip.findAll({
    where: buildDriverTripWhere(query),
    include: driverTripInclude,
    order: [['created_at', 'DESC']],
    limit: 10,
  });
};

export const getAllDriverTripsService = async (query) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await DriverTrip.findAndCountAll({
    where: buildDriverTripWhere(query),
    include: driverTripInclude,
    distinct: true,
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });

  return {
    rows,
    pagination: {
      page,
      limit,
      totalData: count,
      totalPage: Math.ceil(count / limit),
    },
  };
};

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
      throw new AppError('Driver tidak ditemukan, tidak aktif, atau role bukan driver', 404);
    }

    const box = await findBoxForUpdate(payload.box_id, transaction);

    if ([BOXES_STATUS.COMPLETED, BOXES_STATUS.CANCELLED].includes(box.status)) {
      throw new AppError('Box sudah completed/cancelled dan tidak bisa dibuatkan trip', 409);
    }

    if (payload.from_location_id !== box.location_id) {
      throw new AppError('Lokasi asal trip harus sama dengan lokasi box', 400);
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

    const activeBoxShipments = await getActiveBoxShipments(box.id, transaction);

    // Tambahan Cek Kesamaan Shipment lagi:
    const boxShipmentList = await getBoxShipmentsService(payload.box_id, { transaction });
    const shipmentIds = boxShipmentList.box_shipments.map((item) => item.shipment_id);
    const shipmentDriver = payload.shipments.map((item) => item.shipment_id);

    const missingShipmentIds = shipmentIds.filter((id) => !shipmentDriver.includes(id));
    const isIdentik =
      shipmentIds.length === shipmentDriver.length && missingShipmentIds.length === 0;

    if (!isIdentik && missingShipmentIds.length > 0) {
      const reason = 'Shipment dikeluarkan oleh sistem';

      // Unloack dulu Box nya
      const openBoxPayload = {
        status: 'open',
        locked_at: null,
      };
      await updateBoxByIdService(payload.box_id, openBoxPayload, { transaction });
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
      throw new AppError('Box berisi shipment yang sudah completed/cancelled', 409);
    }

    const fromLocation = await validateActiveLocation(payload.from_location_id, transaction);
    const operationalDate = new Date().toLocaleDateString('en-CA');
    const sequenceNumber = await getNextCodeSequence({
      entityType: CODE_SEQUENCE_TYPE.TRIP,
      locationId: fromLocation.id,
      sequenceDate: operationalDate,
      transaction,
    });
    const code = generateCode(CODE_PREFIX.TRIP, fromLocation, operationalDate, sequenceNumber);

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

  return getDriverTripByIdService(driverTripId, { transaction: currentTransaction });
};

export const createDriverTripPicLessService = async (actor, payload) => {
  return await sequelize.transaction(async (transaction) => {
    const boxShipmentList = await getBoxShipmentsService(payload.box_id, { transaction });
    const shipmentIds = boxShipmentList.box_shipments.map((item) => item.shipment_id);
    const shipmentDriver = payload.shipments.map((item) => item.shipment_id);

    const missingShipmentIds = shipmentIds.filter((id) => !shipmentDriver.includes(id));

    const isIdentik =
      shipmentIds.length === shipmentDriver.length && missingShipmentIds.length === 0;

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

    const driverTrips = await createDriverTripService(actor, payload, { transaction });
    console.log('ini payload dari picLess', payload);
    console.log('Tahap 5 berhasil');
    return driverTrips;
  });
};

export const getDriverTripByIdService = async (id, options = {}) => {
  const driverTrip = await DriverTrip.findByPk(id, {
    include: driverTripDetailInclude,
    distinct: true,
    ...options,
  });

  if (!driverTrip) {
    throw new AppError('Trip driver tidak ditemukan', 404);
  }

  return driverTrip;
};

// eslint-disable-next-line no-unused-vars
export const departDriverTripService = async (id, actor, payload = {}) => {
  const result = await sequelize.transaction(async (transaction) => {
    const driverTrip = await findDriverTripForUpdate(id, transaction);

    assertActorCanOperateTrip(driverTrip, actor);

    if (driverTrip.status !== DRIVER_TRIP_STATUS.PREPARING) {
      throw new AppError('Trip driver tidak dalam status preparing', 409);
    }

    const box = await findBoxForUpdate(driverTrip.box_id, transaction);

    if ([BOXES_STATUS.COMPLETED, BOXES_STATUS.CANCELLED].includes(box.status)) {
      throw new AppError('Box sudah completed/cancelled dan tidak bisa diberangkatkan', 409);
    }

    const activeBoxShipments = await getActiveBoxShipments(box.id, transaction);

    if (!activeBoxShipments.length) {
      throw new AppError('Box tidak memiliki shipment aktif untuk diberangkatkan', 400);
    }

    const now = new Date();

    await box.update(
      {
        status: BOXES_STATUS.PICKED_UP,
        locked_at: box.locked_at || now,
        picked_up_at: now,
      },
      { transaction }
    );

    await driverTrip.update(
      {
        status: DRIVER_TRIP_STATUS.DEPARTED,
        departed_at: now,
      },
      { transaction }
    );

    for (const boxShipment of activeBoxShipments) {
      const shipment = boxShipment.shipment;

      if (isFinalShipmentStatus(shipment.status)) {
        throw new AppError(`Shipment ${shipment.code} sudah completed/cancelled`, 409);
      }

      await Shipment.update(
        {
          current_driver_trip_id: driverTrip.id,
          current_box_id: box.id,
          status: SHIPMENT_STATUS.IN_TRANSIT,
        },
        {
          where: { id: shipment.id },
          transaction,
        }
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
          event_type: SHIPMENT_TRACKING_EVENT_TYPE.DEPARTED,
          shipment_status: SHIPMENT_STATUS.IN_TRANSIT,
          notes: `Driver berangkat membawa box ${box.code}`,
          metadata: {
            box_code: box.code,
            driver_trip_code: driverTrip.code,
            shipment_code: shipment.code,
          },
        },
        { transaction }
      );
    }

    return {
      driver_trip_id: driverTrip.id,
      affected_shipments: activeBoxShipments.length,
    };
  });

  return {
    ...result,
    trip: await getDriverTripByIdService(id),
  };
};

export const arriveDriverTripService = async (id, actor, payload = {}, options = {}) => {
  const run = async (transaction) => {
    const driverTrip = await findDriverTripForUpdate(id, transaction);

    assertActorCanOperateTrip(driverTrip, actor);

    if (driverTrip.status !== DRIVER_TRIP_STATUS.DEPARTED) {
      throw new AppError('Trip driver belum berangkat atau sudah tidak dalam perjalanan', 409);
    }

    if (driverTrip.arrived_at) {
      throw new AppError('Trip driver sudah pernah ditandai sampai', 409);
    }

    const box = await findBoxForUpdate(driverTrip.box_id, transaction);
    const activeBoxShipments = await getActiveBoxShipments(box.id, transaction);

    if (!activeBoxShipments.length) {
      throw new AppError('Tidak ada shipment aktif dalam box untuk ditandai sampai', 400);
    }

    const now = new Date();

    await driverTrip.update(
      {
        status: DRIVER_TRIP_STATUS.ARRIVED,
        arrived_at: now,
      },
      { transaction }
    );

    for (const boxShipment of activeBoxShipments) {
      const shipment = boxShipment.shipment;
      const nextStatus = getShipmentArrivalStatus(shipment, driverTrip.to_location_id);
      const eventType = getArrivalEventType(shipment, driverTrip.to_location_id);

      await Shipment.update(
        {
          current_location_id: driverTrip.to_location_id,
          status: nextStatus,
        },
        {
          where: { id: shipment.id },
          transaction,
        }
      );

      await ShipmentTracking.create(
        {
          shipment_id: shipment.id,
          box_id: box.id,
          driver_trip_id: driverTrip.id,
          location_id: driverTrip.to_location_id,
          from_location_id: driverTrip.from_location_id,
          to_location_id: driverTrip.to_location_id,
          actor_id: actor.id,
          event_type: eventType,
          shipment_status: nextStatus,
          notes: `Driver sampai di lokasi tujuan/transit dengan box ${box.code}`,
          metadata: {
            box_code: box.code,
            driver_trip_code: driverTrip.code,
            shipment_code: shipment.code,
            is_final_destination: shipment.destination_location_id === driverTrip.to_location_id,
          },
        },
        { transaction }
      );

      await DeliveryProof.create(
        {
          shipment_id: shipment.id,
          uploaded_by_id: actor.id,
          file_url: payload.notes,
          notes: null,
        },
        { transaction }
      );
    }

    return {
      driver_trip_id: driverTrip.id,
      affected_shipments: activeBoxShipments.length,
    };
  };

  const result = options.transaction
    ? await run(options.transaction)
    : await sequelize.transaction(run);

  const currentTransaction = options.transaction ? options.transaction : null;

  return {
    ...result,
    trip: await getDriverTripByIdService(id, { transaction: currentTransaction }),
  };
};

export const arriveDriverTripPicLessService = async (id, actor, payload = {}) => {
  return await sequelize.transaction(async (transaction) => {
    await arriveDriverTripService(id, actor, payload, { transaction });
    console.log('Arrive berhasil');

    const unloadPayload = {
      ...payload,
      unload_all: true,
    };

    const result = await unloadDriverTripService(id, actor, unloadPayload, { transaction });
    console.log('Unload berhasil');

    await completeDriverTripService(id, actor, payload, { transaction });
    console.log('Complete berhasil');

    return result;
  });
};

export const unloadDriverTripService = async (id, actor, payload = {}, options = {}) => {
  const run = async (transaction) => {
    const driverTrip = await findDriverTripForUpdate(id, transaction);

    assertActorCanOperateTrip(driverTrip, actor);

    if (
      driverTrip.status !== DRIVER_TRIP_STATUS.ARRIVED &&
      driverTrip.status !== DRIVER_TRIP_STATUS.COMPLETED
    ) {
      throw new AppError('Trip driver harus sudah sampai sebelum unload', 409);
    }

    const box = await findBoxForUpdate(driverTrip.box_id, transaction);
    const activeBoxShipments = await getActiveBoxShipments(box.id, transaction);

    if (!activeBoxShipments.length) {
      throw new AppError('Tidak ada shipment aktif dalam box untuk di-unload', 400);
    }

    const selectedBoxShipments = payload.unload_all
      ? activeBoxShipments
      : activeBoxShipments.filter((boxShipment) =>
          payload.shipment_ids.includes(boxShipment.shipment_id)
        );

    if (!selectedBoxShipments.length) {
      throw new AppError('Shipment yang dipilih tidak ditemukan di box aktif ini', 404);
    }

    if (!payload.unload_all && selectedBoxShipments.length !== payload.shipment_ids.length) {
      throw new AppError('Sebagian shipment yang dipilih tidak aktif di box ini', 400);
    }

    const now = new Date();
    const unloadedShipments = [];

    for (const boxShipment of selectedBoxShipments) {
      const shipment = boxShipment.shipment;
      const nextStatus = getShipmentUnloadStatus(shipment, driverTrip.to_location_id);

      await boxShipment.update(
        {
          removed_at: now,
        },
        { transaction }
      );

      await Shipment.update(
        {
          current_box_id: null,
          current_driver_trip_id: null,
          current_location_id: driverTrip.to_location_id,
          status: nextStatus,
        },
        {
          where: { id: shipment.id },
          transaction,
        }
      );

      await ShipmentTracking.create(
        {
          shipment_id: shipment.id,
          box_id: box.id,
          driver_trip_id: driverTrip.id,
          location_id: driverTrip.to_location_id,
          from_location_id: driverTrip.from_location_id,
          to_location_id: driverTrip.to_location_id,
          actor_id: actor.id,
          event_type: SHIPMENT_TRACKING_EVENT_TYPE.SCANNED_BY_PIC_AT_LOCATION,
          shipment_status: nextStatus,
          notes: `Shipment dikeluarkan dari box ${box.code}`,
          metadata: {
            box_code: box.code,
            driver_trip_code: driverTrip.code,
            shipment_code: shipment.code,
            unload_all: Boolean(payload.unload_all),
            is_final_destination: shipment.destination_location_id === driverTrip.to_location_id,
          },
        },
        { transaction }
      );

      unloadedShipments.push({
        id: shipment.id,
        code: shipment.code,
        status: nextStatus,
      });
    }

    const remainingActiveCount = await BoxShipment.count({
      where: {
        box_id: box.id,
        removed_at: null,
      },
      transaction,
    });

    if (remainingActiveCount === 0) {
      await box.update(
        {
          status: BOXES_STATUS.COMPLETED,
          completed_at: box.completed_at || now,
        },
        { transaction }
      );
    }

    return {
      driver_trip_id: driverTrip.id,
      unloaded_count: unloadedShipments.length,
      remaining_active_count: remainingActiveCount,
      unloaded_shipments: unloadedShipments,
    };
  };

  const result = options.transaction
    ? await run(options.transaction)
    : await sequelize.transaction(run);

  const currentTransaction = options.transaction ? options.transaction : null;

  return {
    ...result,
    trip: await getDriverTripByIdService(id, { transaction: currentTransaction }),
  };
};

export const completeDriverTripService = async (id, actor, payload = {}, options = {}) => {
  const run = async (transaction) => {
    const driverTrip = await findDriverTripForUpdate(id, transaction);

    assertActorCanOperateTrip(driverTrip, actor);

    if (driverTrip.status !== DRIVER_TRIP_STATUS.ARRIVED) {
      throw new AppError('Trip driver hanya bisa diselesaikan setelah status arrived', 409);
    }

    const box = await findBoxForUpdate(driverTrip.box_id, transaction);
    const remainingActiveCount = await BoxShipment.count({
      where: {
        box_id: box.id,
        removed_at: null,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    // if (remainingActiveCount > 0) {
    //   throw new AppError(
    //     'Masih ada shipment aktif di box. Unload semua shipment terlebih dahulu',
    //     409
    //   );
    // }

    const now = new Date();

    await driverTrip.update(
      {
        status: DRIVER_TRIP_STATUS.COMPLETED,
        completed_at: now,
        notes: payload.notes ?? driverTrip.notes,
      },
      { transaction }
    );

    if (box.status !== BOXES_STATUS.COMPLETED || !box.completed_at) {
      await box.update(
        {
          status: BOXES_STATUS.COMPLETED,
          completed_at: box.completed_at || now,
        },
        { transaction }
      );
    }

    return {
      driver_trip_id: driverTrip.id,
      remaining_active_count: remainingActiveCount,
    };
  };

  const result = options.transaction
    ? await run(options.transaction)
    : await sequelize.transaction(run);

  const currentTransaction = options.transaction ? options.transaction : null;

  return {
    ...result,
    trip: await getDriverTripByIdService(id, { transaction: currentTransaction }),
  };
};

export const updateDriverTripByIdService = async (id, payload) => {
  const driverTrip = await DriverTrip.findByPk(id);

  if (!driverTrip) {
    throw new AppError('Trip driver tidak ditemukan', 404);
  }

  await driverTrip.update(cleanPayload(payload));

  return getDriverTripByIdService(id);
};

export const deleteDriverTripByIdService = async (id) => {
  const driverTrip = await DriverTrip.findByPk(id);

  if (!driverTrip) {
    throw new AppError('Trip driver tidak ditemukan', 404);
  }

  return safeDestroy(
    driverTrip,
    'Trip driver tidak dapat dihapus karena masih digunakan oleh data lain'
  );
};

export const getDriverTripShipmentsService = async (id) => {
  const driverTrip = await DriverTrip.findByPk(id, {
    include: [
      { model: User, as: 'driver', attributes: userSafeAttributes },
      { model: Box, as: 'box', attributes: ['id', 'code', 'box_date', 'status', 'location_id'] },
      { model: Location, as: 'fromLocation', attributes: locationAttributes },
      { model: Location, as: 'toLocation', attributes: locationAttributes, required: false },
    ],
  });

  if (!driverTrip) {
    throw new AppError('Trip driver tidak ditemukan', 404);
  }

  let shipmentIds = [];

  if (driverTrip.departed_at) {
    const trackingLogs = await ShipmentTracking.findAll({
      where: {
        driver_trip_id: driverTrip.id,
      },
      attributes: ['shipment_id'],
      raw: true,
    });

    shipmentIds = [...new Set(trackingLogs.map((log) => log.shipment_id))];
  }

  const boxShipmentWhere = {
    box_id: driverTrip.box_id,
  };

  if (driverTrip.departed_at && shipmentIds.length > 0) {
    boxShipmentWhere.shipment_id = shipmentIds;
  }

  if (!driverTrip.departed_at) {
    boxShipmentWhere.removed_at = null;
  }

  const boxShipments = await BoxShipment.findAll({
    where: boxShipmentWhere,
    include: [
      {
        model: Shipment,
        as: 'shipment',
        required: true,
        include: [
          { model: User, as: 'sender', attributes: userSafeAttributes, required: false },
          { model: User, as: 'recipient', attributes: userSafeAttributes, required: false },
          {
            model: Location,
            as: 'originLocation',
            attributes: locationAttributes,
            required: false,
          },
          {
            model: Location,
            as: 'destinationLocation',
            attributes: locationAttributes,
            required: false,
          },
          {
            model: Location,
            as: 'currentLocation',
            attributes: locationAttributes,
            required: false,
          },
        ],
      },
      {
        model: User,
        as: 'addedBy',
        attributes: userSafeAttributes,
        required: false,
      },
    ],
    order: [['added_at', 'ASC']],
  });

  return {
    driver_trip: {
      id: driverTrip.id,
      code: driverTrip.code,
      status: driverTrip.status,
      departed_at: driverTrip.departed_at,
      arrived_at: driverTrip.arrived_at,
      completed_at: driverTrip.completed_at,
      driver: driverTrip.driver,
      fromLocation: driverTrip.fromLocation,
      toLocation: driverTrip.toLocation,
    },
    box: driverTrip.box,
    summary: {
      total_shipments: boxShipments.length,
      active_in_box: boxShipments.filter((item) => item.removed_at === null).length,
      removed_from_box: boxShipments.filter((item) => item.removed_at !== null).length,
    },
    shipments: boxShipments,
  };
};
