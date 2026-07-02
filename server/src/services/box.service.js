import { Op } from 'sequelize';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';
import {
  BOXES_STATUS,
  BOX_SHIPMENT_STATUS,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT_TYPE,
} from '#constants/enums.constants';
import { generateAndSaveQRCode } from '#utils/qrCodeGenerator';
import { generateBoxCode } from '#utils/boxCodeGenerator';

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

const MAX_RETRY = 5;

const createBoxWithRetryService = async ({ location_id, category }, transaction) => {
  for (let attempt = 0; attempt < MAX_RETRY; attempt++) {
    try {
      const code = await generateBoxCode({ location_id, category }); // + random suffix di dalamnya
      return await Box.create(
        {
          code,
          location_id,
          category,
          status: BOXES_STATUS.OPEN,
        },
        { transaction }
      );
    } catch (err) {
      const isUniqueViolation = err.name === 'SequelizeUniqueConstraintError';
      if (!isUniqueViolation || attempt === MAX_RETRY - 1) throw err;
      // collision di code -> retry dengan suffix baru
    }
  }
};

const { sequelize, Box, Location, DriverTrip, BoxShipment, Shipment, ShipmentTracking, User } = db;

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
const driverTripAttributes = [
  'id',
  'code',
  'status',
  'driver_id',
  'from_location_id',
  'to_location_id',
];

const buildBoxWhere = ({ q, location_id, status, box_date } = {}) => {
  const where = {
    ...buildSearchWhere(q, ['code', 'notes']),
  };

  if (location_id) where.location_id = location_id;
  if (status) where.status = status;
  if (box_date) where.box_date = box_date;

  return where;
};

const boxListInclude = [
  {
    model: Location,
    as: 'location',
    attributes: ['id', 'name', 'code', 'type', 'address', 'location_flow_type'],
  },
  {
    model: DriverTrip,
    as: 'driverTrip',
    attributes: driverTripAttributes,
    required: false,
  },
];

const boxDetailInclude = [
  {
    model: Location,
    as: 'location',
    attributes: locationAttributes,
  },
  {
    model: DriverTrip,
    as: 'driverTrip',
    attributes: driverTripAttributes,
    required: false,
    include: [
      { model: User, as: 'driver', attributes: userSafeAttributes, required: false },
      { model: Location, as: 'fromLocation', attributes: locationAttributes, required: false },
      { model: Location, as: 'toLocation', attributes: locationAttributes, required: false },
    ],
  },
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
      {
        model: Shipment,
        as: 'shipment',
        attributes: shipmentAttributes,
        required: false,
      },
      {
        model: User,
        as: 'addedBy',
        attributes: userSafeAttributes,
        required: false,
      },
    ],
  },
];

const shipmentScanInclude = [
  { model: Location, as: 'originLocation', attributes: locationAttributes, required: false },
  { model: Location, as: 'destinationLocation', attributes: locationAttributes, required: false },
  { model: Location, as: 'currentLocation', attributes: locationAttributes, required: false },
  { model: Box, as: 'currentBox', attributes: boxAttributes, required: false },
  { model: DriverTrip, as: 'currentDriverTrip', attributes: driverTripAttributes, required: false },
];

const boxShipmentResultInclude = [
  { model: Box, as: 'box', attributes: boxAttributes, required: false },
  { model: Shipment, as: 'shipment', attributes: shipmentAttributes, required: false },
  { model: User, as: 'addedBy', attributes: userSafeAttributes, required: false },
];

const validateActiveLocation = async (id, transaction) => {
  const location = await Location.findOne({
    where: { id, is_active: true },
    transaction,
    lock: transaction?.LOCK?.UPDATE,
  });

  if (!location) {
    throw new AppError('Lokasi tidak ditemukan atau tidak aktif', 404);
  }

  return location;
};

const assertBoxCanReceiveShipment = (box) => {
  if (box.status !== BOXES_STATUS.OPEN) {
    throw new AppError('Box tidak dalam status open, shipment tidak bisa ditambahkan', 409);
  }

  if (box.locked_at !== null) {
    throw new AppError('Box sudah dikunci, shipment tidak bisa ditambahkan', 409);
  }

  if (box.picked_up_at !== null) {
    throw new AppError('Box sudah dipickup driver, shipment tidak bisa ditambahkan', 409);
  }
};

const assertShipmentCanBeScannedToBox = (shipment, box) => {
  if (shipment.status === SHIPMENT_STATUS.COMPLETED) {
    throw new AppError('Shipment sudah completed dan tidak bisa dimasukkan ke box', 409);
  }

  if (shipment.status === SHIPMENT_STATUS.CANCELLED) {
    throw new AppError('Shipment sudah cancelled dan tidak bisa dimasukkan ke box', 409);
  }

  if (shipment.current_driver_trip_id !== null) {
    throw new AppError('Shipment masih berada dalam trip driver aktif', 409);
  }

  if (shipment.current_location_id !== box.location_id) {
    throw new AppError('Shipment tidak berada di lokasi box ini', 400);
  }

  if (shipment.current_box_id && shipment.current_box_id !== box.id) {
    throw new AppError('Shipment masih tercatat berada di box lain', 409);
  }
};

const findShipmentForScan = async ({ shipment_id, shipment_code }, transaction) => {
  const where = shipment_id ? { id: shipment_id } : { code: shipment_code };

  const shipment = await Shipment.findOne({
    where,
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return shipment;
};

export const searchBoxesService = async (query) => {
  return Box.findAll({
    where: buildBoxWhere(query),
    include: boxListInclude,
    order: [['created_at', 'DESC']],
    limit: 10,
  });
};

export const getAllBoxesService = async (query) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await Box.findAndCountAll({
    where: buildBoxWhere(query),
    include: boxListInclude,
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

export const createBoxService = async (payload, options = {}) => {
  const run = async (transaction) => {
    const location = await validateActiveLocation(payload.location_id, transaction);

    // const existingBox = await Box.findOne({
    //   where: {
    //     location_id: payload.location_id,
    //     box_date: payload.box_date,
    //   },
    //   transaction,
    //   lock: transaction.LOCK.UPDATE,
    // });

    // if (existingBox) {
    //   if (existingBox.status === BOXES_STATUS.OPEN) {
    //     return {
    //       boxId: existingBox.id,
    //       isExisting: true,
    //     };
    //   }

    //   throw new AppError(
    //     `Box untuk lokasi dan tanggal ini sudah ada dengan status ${existingBox.status}`,
    //     409
    //   );
    // }

    const code = generateBoxCode(location, payload.box_date);
    const img_qrcode_url = await generateAndSaveQRCode(code);

    const box = await Box.create(
      {
        code,
        location_id: payload.location_id,
        box_date: payload.box_date,
        status: BOXES_STATUS.OPEN,
        img_qrcode_url,
        locked_at: null,
        picked_up_at: null,
        completed_at: null,
        notes: payload.notes || null,
      },
      { transaction }
    );

    return {
      boxId: box.id,
      isExisting: false,
    };
  };

  const result = options.transaction
    ? await run(options.transaction)
    : await sequelize.transaction(run);

  const currentTransaction = options.transaction ? options.transaction : null;

  return {
    box: await getBoxByIdService(result.boxId, { transaction: currentTransaction }),
    is_existing: result.isExisting,
  };
};

export const getBoxByIdService = async (id, options = {}) => {
  const box = await Box.findByPk(id, {
    include: boxDetailInclude,
    distinct: true,
    ...options,
  });

  if (!box) {
    throw new AppError('Box tidak ditemukan', 404);
  }

  return box;
};

export const scanShipmentToBoxService = async (boxId, userId, payload, options = {}) => {
  const run = async (transaction) => {
    const box = await Box.findByPk(boxId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    assertBoxCanReceiveShipment(box);

    const shipment = await findShipmentForScan(payload, transaction);

    assertShipmentCanBeScannedToBox(shipment, box);

    const activeBoxShipment = await BoxShipment.findOne({
      where: {
        shipment_id: shipment.id,
        removed_at: null,
      },
      include: [
        {
          model: Box,
          as: 'box',
          attributes: ['id', 'code', 'status', 'location_id'],
          required: false,
        },
      ],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (activeBoxShipment) {
      if (activeBoxShipment.box_id === box.id) {
        throw new AppError('Shipment sudah ada di box ini', 409);
      }

      throw new AppError(
        `Shipment sedang aktif di box lain${activeBoxShipment.box?.code ? `: ${activeBoxShipment.box.code}` : ''}`,
        409
      );
    }

    const previousBoxShipment = await BoxShipment.findOne({
      where: {
        box_id: box.id,
        shipment_id: shipment.id,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    const now = new Date();
    let boxShipment;
    let eventType = SHIPMENT_TRACKING_EVENT_TYPE.ADDED_TO_BOX;
    let isReAdded = false;

    if (previousBoxShipment) {
      await previousBoxShipment.update(
        {
          removed_at: null,
          added_at: now,
          added_by_id: userId,
          source: BOX_SHIPMENT_STATUS.PIC_SCAN,
        },
        { transaction }
      );

      boxShipment = previousBoxShipment;
      eventType = SHIPMENT_TRACKING_EVENT_TYPE.RE_ADDED_TO_BOX;
      isReAdded = true;
    } else {
      boxShipment = await BoxShipment.create(
        {
          box_id: box.id,
          shipment_id: shipment.id,
          added_by_id: userId,
          source: BOX_SHIPMENT_STATUS.PIC_SCAN,
          added_at: now,
          removed_at: null,
        },
        { transaction }
      );
    }

    await shipment.update(
      {
        current_box_id: box.id,
        current_location_id: box.location_id,
        current_driver_trip_id: null,
        status: SHIPMENT_STATUS.READY_FOR_PICKUP,
      },
      { transaction }
    );

    await ShipmentTracking.create(
      {
        shipment_id: shipment.id,
        box_id: box.id,
        driver_trip_id: null,
        location_id: box.location_id,
        from_location_id: null,
        to_location_id: shipment.destination_location_id,
        actor_id: userId,
        event_type: eventType,
        shipment_status: SHIPMENT_STATUS.READY_FOR_PICKUP,
        notes:
          payload.notes ||
          (isReAdded
            ? `Shipment dimasukkan ulang ke box ${box.code}`
            : `Shipment dimasukkan ke box ${box.code}`),
        metadata: {
          box_code: box.code,
          shipment_code: shipment.code,
          scan_type: BOX_SHIPMENT_STATUS.PIC_SCAN,
          is_re_added: isReAdded,
        },
      },
      { transaction }
    );

    return {
      boxId: box.id,
      shipmentId: shipment.id,
      boxShipmentId: boxShipment.id,
      isReAdded,
    };
  };

  const result = options.transaction
    ? await run(options.transaction)
    : await sequelize.transaction(run);

  const currentTransaction = options.transaction ? options.transaction : null;

  const [box, shipment, boxShipment] = await Promise.all([
    getBoxByIdService(result.boxId, { transaction: currentTransaction }),
    Shipment.findByPk(result.shipmentId, {
      include: shipmentScanInclude,
      transaction: currentTransaction,
    }),
    BoxShipment.findByPk(result.boxShipmentId, {
      include: boxShipmentResultInclude,
      transaction: currentTransaction,
    }),
  ]);

  return {
    action: result.isReAdded ? 're_added_to_box' : 'added_to_box',
    box,
    shipment,
    box_shipment: boxShipment,
  };
};

export const lockBoxService = async (boxId, userId, payload = {}, options = {}) => {
  const run = async (transaction) => {
    const box = await Box.findByPk(boxId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    if (box.status !== BOXES_STATUS.OPEN) {
      throw new AppError('Box tidak dalam status open dan tidak bisa dikunci', 409);
    }

    if (box.locked_at !== null) {
      throw new AppError('Box sudah dikunci', 409);
    }

    const activeBoxShipments = await BoxShipment.findAll({
      where: {
        box_id: box.id,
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

    if (!activeBoxShipments.length) {
      throw new AppError('Box masih kosong dan tidak bisa dikunci', 400);
    }

    const now = new Date();

    await box.update(
      {
        status: BOXES_STATUS.LOCKED,
        locked_at: now,
      },
      { transaction }
    );

    await ShipmentTracking.bulkCreate(
      activeBoxShipments.map((boxShipment) => ({
        shipment_id: boxShipment.shipment_id,
        box_id: box.id,
        driver_trip_id: null,
        location_id: box.location_id,
        from_location_id: null,
        to_location_id: boxShipment.shipment?.destination_location_id || null,
        actor_id: userId,
        event_type: SHIPMENT_TRACKING_EVENT_TYPE.BOX_LOCKED,
        shipment_status: SHIPMENT_STATUS.READY_FOR_PICKUP,
        notes: payload.notes || `Box ${box.code} dikunci dan siap pickup`,
        metadata: {
          box_code: box.code,
          active_shipments_count: activeBoxShipments.length,
        },
      })),
      { transaction }
    );

    return {
      boxId: box.id,
      activeShipmentsCount: activeBoxShipments.length,
    };
  };

  const result = options.transaction
    ? await run(options.transaction)
    : await sequelize.transaction(run);

  return {
    box: await getBoxByIdService(result.boxId),
    active_shipments_count: result.activeShipmentsCount,
  };
};

export const updateBoxByIdService = async (id, payload) => {
  const box = await Box.findByPk(id);

  if (!box) {
    throw new AppError('Box tidak ditemukan', 404);
  }

  await box.update(cleanPayload(payload));

  return getBoxByIdService(id);
};

export const deleteBoxByIdService = async (id) => {
  const box = await Box.findByPk(id);

  if (!box) {
    throw new AppError('Box tidak ditemukan', 404);
  }

  return safeDestroy(box, 'Box tidak dapat dihapus karena masih digunakan oleh data lain');
};

export const getOpenBoxService = async ({ location_id, date }) => {
  return Box.findAll({
    where: {
      location_id,
      box_date: date,
      status: BOXES_STATUS.OPEN,
      locked_at: null,
    },
    include: [
      {
        model: BoxShipment,
        as: 'boxShipments',
        required: false,
        where: { removed_at: null },
        include: [
          {
            model: Shipment,
            as: 'shipment',
            attributes: ['shipment_category'],
          },
        ],
      },
    ],
    order: [['created_at', 'ASC']],
  });
};

export const getBoxShipmentsService = async (boxId, { active_only = true, transaction } = {}) => {
  const box = await Box.findByPk(boxId, {
    attributes: boxAttributes,
    include: [
      {
        model: Location,
        as: 'location',
        attributes: locationAttributes,
        required: false,
      },
    ],
  });

  if (!box) {
    throw new AppError('Box tidak ditemukan', 404);
  }

  const where = { box_id: box.id };

  if (active_only) {
    where.removed_at = null;
  }

  const boxShipments = await BoxShipment.findAll({
    where,
    include: [
      {
        model: Shipment,
        as: 'shipment',
        attributes: shipmentAttributes,
        required: true,
        include: [
          { model: User, as: 'sender', attributes: userSafeAttributes, required: false },
          { model: User, as: 'recipient', attributes: userSafeAttributes, required: false },
          {
            model: Location,
            as: 'destinationLocation',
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
    order: [
      ['removed_at', 'ASC'],
      ['added_at', 'DESC'],
      ['created_at', 'DESC'],
    ],
    transaction,
  });

  return {
    box,
    active_only,
    total: boxShipments.length,
    box_shipments: boxShipments,
  };
};

export const removeShipmentFromBoxService = async (boxId, userId, payload, options = {}) => {
  const run = async (transaction) => {
    const box = await Box.findByPk(boxId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    if (box.status !== BOXES_STATUS.OPEN) {
      throw new AppError('Shipment hanya bisa dikeluarkan dari box yang masih open', 409);
    }

    if (box.locked_at !== null) {
      throw new AppError('Box sudah dikunci, shipment tidak bisa dikeluarkan dari box', 409);
    }

    if (box.picked_up_at !== null) {
      throw new AppError('Box sudah dipickup driver, gunakan endpoint unload driver trip', 409);
    }

    const boxShipment = await BoxShipment.findOne({
      where: {
        box_id: box.id,
        shipment_id: payload.shipment_id,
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

    if (!boxShipment) {
      throw new AppError('Shipment tidak ditemukan di box aktif ini', 404);
    }

    const shipment = await Shipment.findByPk(payload.shipment_id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!shipment) {
      throw new AppError('Shipment tidak ditemukan', 404);
    }

    if (shipment.current_box_id !== box.id) {
      throw new AppError('Shipment tidak sedang tercatat berada di box ini', 409);
    }

    const now = new Date();

    await boxShipment.update(
      {
        removed_at: now,
      },
      { transaction }
    );

    await shipment.update(
      {
        current_box_id: null,
        current_driver_trip_id: null,
        current_location_id: box.location_id,
        status: SHIPMENT_STATUS.PENDING,
      },
      { transaction }
    );

    await ShipmentTracking.create(
      {
        shipment_id: shipment.id,
        box_id: box.id,
        driver_trip_id: null,
        location_id: box.location_id,
        from_location_id: null,
        to_location_id: shipment.destination_location_id,
        actor_id: userId,
        event_type: SHIPMENT_TRACKING_EVENT_TYPE.STATUS_CHANGED,
        shipment_status: SHIPMENT_STATUS.PENDING,
        notes: payload.reason,
        metadata: {
          action: 'removed_from_box',
          reason: payload.reason,
          box_code: box.code,
          shipment_code: shipment.code,
          previous_status: boxShipment.shipment?.status || null,
        },
      },
      { transaction }
    );

    return {
      boxId: box.id,
      shipmentId: shipment.id,
      boxShipmentId: boxShipment.id,
    };
  };

  const result = options.transaction
    ? await run(options.transaction)
    : await sequelize.transaction(run);

  const [box, shipment, boxShipment] = await Promise.all([
    getBoxByIdService(result.boxId),
    Shipment.findByPk(result.shipmentId, {
      include: shipmentScanInclude,
    }),
    BoxShipment.findByPk(result.boxShipmentId, {
      include: boxShipmentResultInclude,
    }),
  ]);

  return {
    action: 'removed_from_box',
    box,
    shipment,
    box_shipment: boxShipment,
  };
};

export const getIncomingBoxesService = async (query = {}) => {
  const { location_id } = query;

  if (!location_id) {
    throw new AppError('location_id lokasi tujuan wajib diisi', 400);
  }

  const incomingBoxInclude = boxListInclude.map((includeItem) => {
    if (includeItem.as !== 'driverTrip') {
      return includeItem;
    }

    return {
      ...includeItem,
      required: true,
      where: {
        to_location_id: location_id,
      },
    };
  });

  return Box.findAll({
    where: buildBoxWhere({
      q: query.q,
      status: query.status,
      box_date: query.box_date,
    }),
    include: incomingBoxInclude,
    order: [
      [{ model: DriverTrip, as: 'driverTrip' }, 'arrived_at', 'DESC'],
      [{ model: DriverTrip, as: 'driverTrip' }, 'departed_at', 'DESC'],
      ['created_at', 'DESC'],
    ],
    limit: 10,
  });
};

export const findOrCreateOpenBoxService = async (
  { location_id, category, exclude_box_id },
  transaction
) => {
  const whereClause = {
    location_id,
    category,
    status: BOXES_STATUS.OPEN,
  };

  if (exclude_box_id) {
    whereClause.id = { [Op.ne]: exclude_box_id };
  }

  const existingOpenBox = await Box.findOne({
    where: whereClause,
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (existingOpenBox) {
    return existingOpenBox;
  }

  return createBoxWithRetryService({ location_id, category }, transaction);
};