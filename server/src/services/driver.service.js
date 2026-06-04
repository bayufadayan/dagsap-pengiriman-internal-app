import { Op } from 'sequelize';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';
import {
  SHIPMENT_STATUS,
  ASSIGNMENT_STATUS,
  ROUTE_STATUS,
  ITEM_STATUS,
  SCAN_TYPE,
  CONDITION_STATUS,
  USER_ROLE,
} from '#constants/enums.constants';

const {
  User,
  Shipment,
  ShipmentAssignment,
  ShipmentItem,
  ShipmentRoute,
  ShipmentLog,
  OfficeLocation,
  ScanLog,
  ItemConditionLog,
  sequelize,
} = db;

// ─── Status Groups ────────────────────────────────────────────────────────

const ACTIVE_ASSIGNMENT_STATUSES = [
  ASSIGNMENT_STATUS.ASSIGNED,
  ASSIGNMENT_STATUS.IN_PROGRESS,
  ASSIGNMENT_STATUS.IN_TRANSIT,
  ASSIGNMENT_STATUS.ISSUE_REPORTED,
];

const ACTIVE_SHIPMENT_STATUSES = [
  SHIPMENT_STATUS.DRIVER_ASSIGNED,
  SHIPMENT_STATUS.IN_TRANSIT,
  SHIPMENT_STATUS.PARTIAL_DELIVERED,
  SHIPMENT_STATUS.DELAYED,
];

const DONE_ASSIGNMENT_STATUSES = [
  ASSIGNMENT_STATUS.COMPLETED,
  ASSIGNMENT_STATUS.CANCELLED,
  ASSIGNMENT_STATUS.FAILED,
];

// ─── Shared Attributes ────────────────────────────────────────────────────

const driverAttributes = ['id', 'fullname', 'email', 'phone', 'role'];

const userAttributes = ['id', 'fullname', 'email', 'phone', 'role'];

const recipientAttributes = ['id', 'fullname', 'email', 'phone'];

const locationAttributes = [
  'id',
  'name',
  'code',
  'address',
  'building',
  'floor',
  'room',
  'department',
];

// ─── Shared Includes ──────────────────────────────────────────────────────

function buildShipmentInclude({ withLogs = false } = {}) {
  const include = [
    {
      model: User,
      as: 'creator',
      attributes: userAttributes,
    },
    {
      model: ShipmentItem,
      as: 'items',
      separate: true,
      order: [['createdAt', 'ASC']],
    },
    {
      model: ShipmentRoute,
      as: 'routes',
      separate: true,
      order: [['route_order', 'ASC']],
      include: [
        {
          model: User,
          as: 'recipient',
          attributes: recipientAttributes,
        },
        {
          model: OfficeLocation,
          as: 'location',
          attributes: locationAttributes,
        },
      ],
    },
  ];

  if (withLogs) {
    include.push({
      model: ShipmentLog,
      as: 'logs',
      separate: true,
      limit: 10,
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: User,
          as: 'actor',
          attributes: ['id', 'fullname', 'role'],
        },
      ],
    });
  }

  return include;
}

// ─── Helpers ──────────────────────────────────────────────────────────────

function normalizeUpper(value) {
  if (typeof value !== 'string') return value;
  return value.trim().toUpperCase();
}

function isDriver(actor) {
  return actor?.role === USER_ROLE.DRIVER;
}

function toPlain(model) {
  return typeof model?.toJSON === 'function' ? model.toJSON() : model;
}

/**
 * Ambil assignment beserta shipment lengkap.
 * Jika actor adalah DRIVER, pastikan assignment miliknya.
 */
async function findAssignment(assignmentId, actor, { withLogs = false, transaction } = {}) {
  const where = { id: assignmentId };

  if (isDriver(actor)) {
    where.driver_user_id = actor.id;
  }

  const assignment = await ShipmentAssignment.findOne({
    where,
    include: [
      {
        model: User,
        as: 'driver',
        attributes: driverAttributes,
      },
      {
        model: User,
        as: 'assignedBy',
        attributes: driverAttributes,
      },
      {
        model: Shipment,
        as: 'shipment',
        required: true,
        include: buildShipmentInclude({ withLogs }),
      },
    ],
    transaction,
  });

  if (!assignment) {
    throw new AppError('Tugas tidak ditemukan', 404);
  }

  return assignment;
}

/**
 * Pastikan assignment masih bisa diproses.
 */
function assertProcessable(assignment) {
  if (DONE_ASSIGNMENT_STATUSES.includes(assignment.status)) {
    throw new AppError(`Tugas berstatus "${assignment.status}" tidak bisa lagi diproses`, 400);
  }
}

/**
 * Cari item berdasarkan item_codes.
 * Kalau item_codes kosong, berarti semua item shipment diproses.
 */
function resolveItems(allItems = [], itemCodes = []) {
  if (!itemCodes || itemCodes.length === 0) return allItems;

  const found = allItems.filter((item) => itemCodes.includes(item.item_code));

  if (found.length !== itemCodes.length) {
    const missing = itemCodes.filter((code) => !allItems.some((item) => item.item_code === code));
    throw new AppError(`Kode barang tidak ditemukan: ${missing.join(', ')}`, 400);
  }

  return found;
}

/**
 * Ambil rute berikutnya yang belum diterima.
 */
function getNextPendingRoute(shipment) {
  const sortedRoutes = [...(shipment.routes ?? [])].sort((a, b) => a.route_order - b.route_order);

  return (
    sortedRoutes.find(
      (route) =>
        route.route_order > shipment.current_route_order && route.status !== ROUTE_STATUS.RECEIVED
    ) ?? null
  );
}

/**
 * Tulis shipment log.
 */
async function writeLog(shipmentId, actorId, action, description, transaction) {
  await ShipmentLog.create(
    {
      shipment_id: shipmentId,
      actor_user_id: actorId,
      action,
      description,
    },
    { transaction }
  );
}

/**
 * Mapping issue ke status item.
 */
function getItemStatusByIssueType(issueType) {
  if (issueType === CONDITION_STATUS.MISSING) return ITEM_STATUS.LOST;
  if (issueType === CONDITION_STATUS.DAMAGED) return ITEM_STATUS.DAMAGED;

  return ITEM_STATUS.IN_TRANSIT;
}

/**
 * Mapping issue ke status shipment.
 */
function getShipmentStatusByIssueType(issueType) {
  const failedIssues = [CONDITION_STATUS.MISSING, CONDITION_STATUS.DAMAGED];

  if (failedIssues.includes(issueType)) {
    return SHIPMENT_STATUS.FAILED;
  }

  return SHIPMENT_STATUS.DELAYED;
}

/**
 * Tidak semua issue cocok masuk ke condition log.
 * DELAYED / OTHER cukup masuk ShipmentLog.
 */
function shouldCreateConditionLog(issueType) {
  return [CONDITION_STATUS.DAMAGED, CONDITION_STATUS.MISSING].includes(issueType);
}

// ─── Presentation Helpers ─────────────────────────────────────────────────

function deriveTaskStatus(assignmentStatus, shipmentStatus) {
  if (
    assignmentStatus === ASSIGNMENT_STATUS.COMPLETED ||
    shipmentStatus === SHIPMENT_STATUS.COMPLETED
  ) {
    return 'Selesai';
  }

  if (
    assignmentStatus === ASSIGNMENT_STATUS.CANCELLED ||
    shipmentStatus === SHIPMENT_STATUS.CANCELLED
  ) {
    return 'Dibatalkan';
  }

  if (assignmentStatus === ASSIGNMENT_STATUS.FAILED || shipmentStatus === SHIPMENT_STATUS.FAILED) {
    return 'Gagal';
  }

  if (
    assignmentStatus === ASSIGNMENT_STATUS.ISSUE_REPORTED ||
    shipmentStatus === SHIPMENT_STATUS.DELAYED
  ) {
    return 'Bermasalah';
  }

  if ([SHIPMENT_STATUS.IN_TRANSIT, SHIPMENT_STATUS.PARTIAL_DELIVERED].includes(shipmentStatus)) {
    return 'Diantar';
  }

  return 'Pickup';
}

const STATUS_VARIANT = Object.freeze({
  Selesai: 'success',
  Diantar: 'primary',
  Pickup: 'warning',
  Bermasalah: 'warning',
  Dibatalkan: 'danger',
  Gagal: 'danger',
});

const STATUS_ACTION = Object.freeze({
  Selesai: 'Lihat Riwayat',
  Diantar: 'Konfirmasi Delivery',
  Pickup: 'Mulai Pickup',
  Bermasalah: 'Lihat Masalah',
  Dibatalkan: 'Tugas Dibatalkan',
  Gagal: 'Tugas Gagal',
});

function formatTaskListItem(assignment) {
  const plain = toPlain(assignment);
  const shipment = plain.shipment;
  const taskStatus = deriveTaskStatus(plain.status, shipment.status);
  const currentRoute = getNextPendingRoute(shipment);

  return {
    assignment_id: plain.id,
    shipment_id: shipment.id,
    shipment_code: shipment.shipment_code,
    title: shipment.title,
    description: shipment.description,

    status: taskStatus,
    raw_assignment_status: plain.status,
    raw_shipment_status: shipment.status,

    variant: STATUS_VARIANT[taskStatus] ?? 'secondary',
    action: STATUS_ACTION[taskStatus] ?? '-',

    sender: shipment.creator?.fullname ?? '-',
    sender_phone: shipment.creator?.phone ?? '-',

    item_count: shipment.items?.length ?? 0,
    route_count: shipment.routes?.length ?? 0,

    current_destination: currentRoute?.location?.name ?? '-',
    current_route: currentRoute
      ? {
          id: currentRoute.id,
          order: currentRoute.route_order,
          status: currentRoute.status,
          recipient: currentRoute.recipient,
          location: currentRoute.location,
        }
      : null,

    assigned_at: plain.assigned_at,
    pickup_at: plain.pickup_at,
    completed_at: plain.completed_at,
  };
}

function calcDuration(start, end) {
  if (!start || !end) return '-';

  const diffMs = new Date(end) - new Date(start);
  if (diffMs <= 0) return '-';

  const hours = Math.floor(diffMs / 3_600_000);
  const minutes = Math.floor((diffMs % 3_600_000) / 60_000);

  if (hours === 0) return `${minutes} menit`;
  if (minutes === 0) return `${hours} jam`;

  return `${hours} jam ${minutes} menit`;
}

// ─── Services ─────────────────────────────────────────────────────────────

// GET /api/drivers/available — Admin
export const getAvailableDriversService = async () => {
  const busyIds = (
    await ShipmentAssignment.findAll({
      attributes: ['driver_user_id'],
      where: {
        driver_user_id: { [Op.ne]: null },
        status: { [Op.in]: ACTIVE_ASSIGNMENT_STATUSES },
      },
      include: [
        {
          model: Shipment,
          as: 'shipment',
          required: true,
          where: {
            status: { [Op.in]: ACTIVE_SHIPMENT_STATUSES },
          },
          attributes: [],
        },
      ],
      raw: true,
    })
  ).map((assignment) => assignment.driver_user_id);

  const where = {
    role: USER_ROLE.DRIVER,
    is_active: true,
  };

  if (busyIds.length > 0) {
    where.id = { [Op.notIn]: busyIds };
  }

  return User.findAll({
    where,
    attributes: driverAttributes,
    order: [['fullname', 'ASC']],
  });
};

// GET /api/drivers/tasks — Driver miliknya | Admin semua aktif
export const getDriverTasksService = async (actor) => {
  const where = {
    status: { [Op.in]: ACTIVE_ASSIGNMENT_STATUSES },
  };

  if (isDriver(actor)) {
    where.driver_user_id = actor.id;
  }

  const assignments = await ShipmentAssignment.findAll({
    where,
    include: [
      {
        model: User,
        as: 'driver',
        attributes: driverAttributes,
      },
      {
        model: Shipment,
        as: 'shipment',
        required: true,
        include: buildShipmentInclude(),
      },
    ],
    order: [['assigned_at', 'DESC']],
  });

  return assignments.map(formatTaskListItem);
};

// GET /api/drivers/tasks/:assignmentId — Driver miliknya | Admin semua
export const getDriverTaskDetailService = async (assignmentId, actor) => {
  const assignment = await findAssignment(assignmentId, actor, { withLogs: true });

  const plain = assignment.toJSON();
  const shipment = plain.shipment;
  const taskStatus = deriveTaskStatus(plain.status, shipment.status);
  const currentRoute = getNextPendingRoute(shipment);

  return {
    assignment_id: plain.id,
    assignment_status: plain.status,
    task_status: taskStatus,
    variant: STATUS_VARIANT[taskStatus] ?? 'secondary',
    action: STATUS_ACTION[taskStatus] ?? '-',

    assigned_at: plain.assigned_at,
    pickup_at: plain.pickup_at,
    completed_at: plain.completed_at,

    driver: plain.driver,
    assigned_by: plain.assignedBy,

    shipment: {
      id: shipment.id,
      shipment_code: shipment.shipment_code,
      title: shipment.title,
      description: shipment.description,
      is_round_trip: shipment.is_round_trip,
      status: shipment.status,
      current_route_order: shipment.current_route_order,
      created_at: shipment.createdAt,
      creator: shipment.creator,
    },

    summary: {
      item_count: shipment.items?.length ?? 0,
      route_count: shipment.routes?.length ?? 0,
    },

    current_route: currentRoute
      ? {
          id: currentRoute.id,
          order: currentRoute.route_order,
          status: currentRoute.status,
          notes: currentRoute.notes,
          receive_at: currentRoute.receive_at,
          recipient: currentRoute.recipient,
          location: currentRoute.location,
        }
      : null,

    items: shipment.items ?? [],
    routes: shipment.routes ?? [],
    logs: shipment.logs ?? [],
  };
};

// POST /api/drivers/tasks/:assignmentId/scan — Driver
export const scanItemService = async (assignmentId, driverId, payload) => {
  const scanType = normalizeUpper(payload.scan_type || SCAN_TYPE.VALIDATE);

  const assignment = await findAssignment(assignmentId, {
    id: driverId,
    role: USER_ROLE.DRIVER,
  });

  assertProcessable(assignment);

  const shipment = assignment.shipment;
  const item = shipment.items.find((shipmentItem) => shipmentItem.item_code === payload.item_code);

  if (!item) {
    throw new AppError(
      `Barang dengan kode "${payload.item_code}" tidak ditemukan pada tugas ini`,
      404
    );
  }

  const now = new Date();

  const scanLog = await ScanLog.create({
    shipment_id: shipment.id,
    shipment_item_id: item.id,
    scanned_by_user_id: driverId,
    scan_type: scanType,
    scanned_at: now,
    notes: payload.notes || `Scan ${scanType} untuk barang ${payload.item_code}`,
  });

  return {
    valid: true,
    scan_type: scanType,

    assignment: {
      id: assignment.id,
      status: assignment.status,
    },

    item: {
      id: item.id,
      item_code: item.item_code,
      item_name: item.item_name,
      item_type: item.item_type,
      status: item.status,
    },

    scan_log_id: scanLog.id,
    scanned_at: scanLog.scanned_at,
  };
};

// POST /api/drivers/tasks/:assignmentId/confirm-pickup — Driver
export const confirmPickupService = async (assignmentId, driverId, payload) => {
  const t = await sequelize.transaction();

  try {
    const assignment = await findAssignment(
      assignmentId,
      {
        id: driverId,
        role: USER_ROLE.DRIVER,
      },
      { transaction: t }
    );

    assertProcessable(assignment);

    const shipment = assignment.shipment;

    if (assignment.pickup_at) {
      throw new AppError('Pickup sudah pernah dikonfirmasi', 400);
    }

    if (shipment.status !== SHIPMENT_STATUS.DRIVER_ASSIGNED) {
      throw new AppError('Pengiriman belum siap untuk pickup', 400);
    }

    const targetItems = resolveItems(shipment.items, payload.item_codes);
    const now = new Date();

    await ShipmentAssignment.update(
      {
        status: ASSIGNMENT_STATUS.IN_TRANSIT,
        pickup_at: now,
      },
      {
        where: { id: assignment.id },
        transaction: t,
      }
    );

    await Shipment.update(
      {
        status: SHIPMENT_STATUS.IN_TRANSIT,
      },
      {
        where: { id: shipment.id },
        transaction: t,
      }
    );

    await ShipmentItem.update(
      {
        status: ITEM_STATUS.PICKED_UP,
      },
      {
        where: { shipment_id: shipment.id },
        transaction: t,
      }
    );

    if (targetItems.length > 0) {
      await ScanLog.bulkCreate(
        targetItems.map((item) => ({
          shipment_id: shipment.id,
          shipment_item_id: item.id,
          scanned_by_user_id: driverId,
          scan_type: SCAN_TYPE.PICKUP,
          scanned_at: now,
          notes: payload.notes || `Barang ${item.item_code} discan saat pickup`,
        })),
        { transaction: t }
      );
    }

    await writeLog(
      shipment.id,
      driverId,
      'PICKUP_CONFIRMED',
      payload.notes || 'Driver mengonfirmasi pickup barang.',
      t
    );

    await t.commit();

    return {
      assignment_id: assignment.id,
      shipment_id: shipment.id,
      shipment_code: shipment.shipment_code,
      assignment_status: ASSIGNMENT_STATUS.IN_TRANSIT,
      shipment_status: SHIPMENT_STATUS.IN_TRANSIT,
      pickup_at: now,
      scanned_item_count: targetItems.length,
    };
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// POST /api/drivers/tasks/:assignmentId/confirm-delivery — Driver
// POST /api/drivers/tasks/:assignmentId/confirm-delivery — Driver
export const confirmDeliveryService = async (assignmentId, driverId, payload) => {
  const t = await sequelize.transaction();

  try {
    const assignment = await findAssignment(
      assignmentId,
      {
        id: driverId,
        role: USER_ROLE.DRIVER,
      },
      { transaction: t }
    );

    assertProcessable(assignment);

    const shipment = assignment.shipment;

    if (!assignment.pickup_at) {
      throw new AppError('Pickup harus dikonfirmasi terlebih dahulu sebelum delivery', 400);
    }

    const allowedShipmentStatuses = [SHIPMENT_STATUS.IN_TRANSIT, SHIPMENT_STATUS.PARTIAL_DELIVERED];

    if (!allowedShipmentStatuses.includes(shipment.status)) {
      throw new AppError('Pengiriman belum berada dalam proses delivery', 400);
    }

    const targetRoute = payload.route_id
      ? shipment.routes.find((route) => route.id === payload.route_id)
      : getNextPendingRoute(shipment);

    if (!targetRoute) {
      throw new AppError('Rute delivery berikutnya tidak ditemukan', 404);
    }

    if (targetRoute.status === ROUTE_STATUS.RECEIVED) {
      throw new AppError('Rute ini sudah dikonfirmasi diterima oleh penerima', 400);
    }

    if (targetRoute.status === ROUTE_STATUS.DELIVERED) {
      throw new AppError('Rute ini sudah diantar dan sedang menunggu konfirmasi penerima', 400);
    }

    if (targetRoute.status !== ROUTE_STATUS.PENDING) {
      throw new AppError(
        `Rute berstatus "${targetRoute.status}" tidak bisa dikonfirmasi delivery`,
        400
      );
    }

    const expectedOrder = shipment.current_route_order + 1;

    if (targetRoute.route_order !== expectedOrder) {
      throw new AppError(
        `Tidak bisa melewati urutan rute. Rute berikutnya adalah rute ke-${expectedOrder}`,
        400
      );
    }

    const targetItems = resolveItems(shipment.items, payload.item_codes);
    const conditionStatus = normalizeUpper(payload.condition_status || CONDITION_STATUS.GOOD);
    const now = new Date();

    const [updatedRouteCount] = await ShipmentRoute.update(
      {
        status: ROUTE_STATUS.DELIVERED,
        notes: payload.notes || targetRoute.notes,
      },
      {
        where: {
          id: targetRoute.id,
          status: ROUTE_STATUS.PENDING,
        },
        transaction: t,
      }
    );

    if (updatedRouteCount === 0) {
      throw new AppError('Rute gagal dikonfirmasi karena status sudah berubah', 409);
    }

    const allRoutesDeliveredOrReceived = shipment.routes.every((route) => {
      if (route.id === targetRoute.id) return true;

      return [ROUTE_STATUS.DELIVERED, ROUTE_STATUS.RECEIVED].includes(route.status);
    });

    await Shipment.update(
      {
        status: SHIPMENT_STATUS.PARTIAL_DELIVERED,
      },
      {
        where: { id: shipment.id },
        transaction: t,
      }
    );

    await ShipmentAssignment.update(
      {
        status: ASSIGNMENT_STATUS.IN_TRANSIT,
      },
      {
        where: { id: assignment.id },
        transaction: t,
      }
    );

    await ShipmentItem.update(
      {
        status: ITEM_STATUS.IN_TRANSIT,
      },
      {
        where: { shipment_id: shipment.id },
        transaction: t,
      }
    );

    if (targetItems.length > 0) {
      await ScanLog.bulkCreate(
        targetItems.map((item) => ({
          shipment_id: shipment.id,
          shipment_item_id: item.id,
          scanned_by_user_id: driverId,
          scan_type: SCAN_TYPE.DELIVERY,
          scanned_at: now,
          notes: payload.notes || `Barang ${item.item_code} discan saat delivery`,
        })),
        { transaction: t }
      );

      await ItemConditionLog.bulkCreate(
        targetItems.map((item) => ({
          shipment_item_id: item.id,
          shipment_route_id: targetRoute.id,
          checked_by_user_id: driverId,
          condition_status: conditionStatus,
          photo_url: payload.photo_url || null,
          notes: payload.notes || null,
        })),
        { transaction: t }
      );
    }

    await writeLog(
      shipment.id,
      driverId,
      allRoutesDeliveredOrReceived ? 'ALL_ROUTES_DELIVERED' : 'DELIVERY_CONFIRMED',
      payload.notes || `Driver mengonfirmasi delivery untuk rute ke-${targetRoute.route_order}.`,
      t
    );

    await t.commit();

    return {
      assignment_id: assignment.id,
      shipment_id: shipment.id,
      shipment_code: shipment.shipment_code,
      assignment_status: ASSIGNMENT_STATUS.IN_TRANSIT,
      shipment_status: SHIPMENT_STATUS.PARTIAL_DELIVERED,

      delivered_route: {
        id: targetRoute.id,
        route_order: targetRoute.route_order,
        status: ROUTE_STATUS.DELIVERED,
        delivery_confirmed_at: now,
        receive_at: null,
      },

      is_completed: false,
      is_waiting_receiver_confirmation: true,
      is_all_routes_delivered: allRoutesDeliveredOrReceived,
      scanned_item_count: targetItems.length,
    };
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// POST /api/drivers/tasks/:assignmentId/report-issue — Driver
export const reportIssueService = async (assignmentId, driverId, payload) => {
  const t = await sequelize.transaction();

  try {
    const assignment = await findAssignment(
      assignmentId,
      {
        id: driverId,
        role: USER_ROLE.DRIVER,
      },
      { transaction: t }
    );

    assertProcessable(assignment);

    const shipment = assignment.shipment;
    const issueType = normalizeUpper(payload.issue_type);
    const now = new Date();

    const relatedItem = payload.item_code
      ? shipment.items.find((item) => item.item_code === payload.item_code)
      : null;

    if (payload.item_code && !relatedItem) {
      throw new AppError(`Barang dengan kode "${payload.item_code}" tidak ditemukan`, 404);
    }

    const relatedRoute = payload.route_id
      ? shipment.routes.find((route) => route.id === payload.route_id)
      : getNextPendingRoute(shipment);

    if (payload.route_id && !relatedRoute) {
      throw new AppError('Rute tidak ditemukan pada tugas ini', 404);
    }

    const newShipmentStatus = getShipmentStatusByIssueType(issueType);

    await ShipmentAssignment.update(
      {
        status: ASSIGNMENT_STATUS.ISSUE_REPORTED,
      },
      {
        where: { id: assignment.id },
        transaction: t,
      }
    );

    await Shipment.update(
      {
        status: newShipmentStatus,
      },
      {
        where: { id: shipment.id },
        transaction: t,
      }
    );

    if (relatedItem) {
      await ShipmentItem.update(
        {
          status: getItemStatusByIssueType(issueType),
        },
        {
          where: { id: relatedItem.id },
          transaction: t,
        }
      );

      await ScanLog.create(
        {
          shipment_id: shipment.id,
          shipment_item_id: relatedItem.id,
          scanned_by_user_id: driverId,
          scan_type: SCAN_TYPE.ISSUE,
          scanned_at: now,
          notes: payload.notes,
        },
        { transaction: t }
      );
    }

    if (relatedItem && relatedRoute && shouldCreateConditionLog(issueType)) {
      await ItemConditionLog.create(
        {
          shipment_item_id: relatedItem.id,
          shipment_route_id: relatedRoute.id,
          checked_by_user_id: driverId,
          condition_status: issueType,
          photo_url: payload.photo_url || null,
          notes: payload.notes,
        },
        { transaction: t }
      );
    }

    await writeLog(shipment.id, driverId, 'ISSUE_REPORTED', `[${issueType}] ${payload.notes}`, t);

    await t.commit();

    return {
      assignment_id: assignment.id,
      shipment_id: shipment.id,
      shipment_code: shipment.shipment_code,
      assignment_status: ASSIGNMENT_STATUS.ISSUE_REPORTED,
      shipment_status: newShipmentStatus,

      issue: {
        type: issueType,
        notes: payload.notes,
        item_code: payload.item_code || null,
        route_id: relatedRoute?.id || null,
        photo_url: payload.photo_url || null,
      },
    };
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// GET /api/drivers/history — Driver miliknya | Admin semua selesai
export const getDriverHistoryService = async (actor) => {
  const assignmentWhere = {
    status: { [Op.in]: DONE_ASSIGNMENT_STATUSES },
  };

  if (isDriver(actor)) {
    assignmentWhere.driver_user_id = actor.id;
  }

  const assignments = await ShipmentAssignment.findAll({
    where: assignmentWhere,
    include: [
      {
        model: User,
        as: 'driver',
        attributes: driverAttributes,
      },
      {
        model: Shipment,
        as: 'shipment',
        required: true,
        include: [
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'fullname', 'phone'],
          },
          {
            model: ShipmentItem,
            as: 'items',
            attributes: ['id', 'item_code', 'item_name', 'status'],
          },
          {
            model: ShipmentRoute,
            as: 'routes',
            separate: true,
            order: [['route_order', 'ASC']],
            attributes: ['id', 'route_order', 'status'],
          },
        ],
      },
    ],
    order: [['updatedAt', 'DESC']],
  });

  return assignments.map((assignment) => {
    const plain = assignment.toJSON();
    const shipment = plain.shipment;
    const taskStatus = deriveTaskStatus(plain.status, shipment.status);
    const finishedAt = plain.completed_at || plain.updatedAt;

    return {
      assignment_id: plain.id,
      shipment_id: shipment.id,
      shipment_code: shipment.shipment_code,
      title: shipment.title,

      status: taskStatus,
      raw_assignment_status: plain.status,
      raw_shipment_status: shipment.status,
      variant: STATUS_VARIANT[taskStatus] ?? 'secondary',

      driver: plain.driver,
      sender: shipment.creator?.fullname ?? '-',

      item_count: shipment.items?.length ?? 0,
      route_count: shipment.routes?.length ?? 0,

      assigned_at: plain.assigned_at,
      pickup_at: plain.pickup_at,
      finished_at: finishedAt,
      duration: calcDuration(plain.assigned_at, finishedAt),
    };
  });
};
