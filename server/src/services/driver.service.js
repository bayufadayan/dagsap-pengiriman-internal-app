import { Op, Sequelize } from 'sequelize';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';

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

const ACTIVE_ASSIGNMENT_STATUSES = [
  'ASSIGNED',
  'IN_PROGRESS',
  'PICKUP',
  'IN_TRANSIT',
  'ISSUE_REPORTED',
];

const ACTIVE_SHIPMENT_STATUSES = ['DRIVER_ASSIGNED', 'IN_TRANSIT', 'PARTIAL_DELIVERED', 'DELAYED'];

const HISTORY_ASSIGNMENT_STATUSES = ['COMPLETED', 'CANCELLED', 'FAILED'];
const HISTORY_SHIPMENT_STATUSES = ['COMPLETED', 'CANCELLED', 'FAILED'];

function getCurrentRoute(shipment) {
  const routes = shipment?.routes || [];

  if (!routes.length) return null;

  const currentRoute =
    routes.find((route) => route.route_order > shipment.current_route_order) ||
    routes[routes.length - 1];

  return currentRoute;
}

function getDriverTaskStatus(assignmentStatus, shipmentStatus) {
  if (shipmentStatus === 'COMPLETED' || assignmentStatus === 'COMPLETED') {
    return 'Selesai';
  }

  if (shipmentStatus === 'CANCELLED' || assignmentStatus === 'CANCELLED') {
    return 'Dibatalkan';
  }

  if (shipmentStatus === 'FAILED' || assignmentStatus === 'FAILED') {
    return 'Gagal';
  }

  if (shipmentStatus === 'DELAYED' || assignmentStatus === 'ISSUE_REPORTED') {
    return 'Bermasalah';
  }

  if (shipmentStatus === 'IN_TRANSIT' || shipmentStatus === 'PARTIAL_DELIVERED') {
    return 'Diantar';
  }

  return 'Pickup';
}

function getStatusVariant(status) {
  if (status === 'Selesai') return 'success';
  if (status === 'Diantar') return 'primary';
  if (status === 'Dibatalkan') return 'danger';
  if (status === 'Gagal') return 'danger';
  if (status === 'Bermasalah') return 'warning';
  return 'warning';
}

function getActionLabel(status) {
  if (status === 'Selesai') return 'Lihat Riwayat';
  if (status === 'Diantar') return 'Konfirmasi Delivery';
  if (status === 'Dibatalkan') return 'Tugas Dibatalkan';
  if (status === 'Gagal') return 'Tugas Gagal';
  if (status === 'Bermasalah') return 'Lihat Masalah';
  return 'Mulai Pickup';
}

function calculateDuration(startDate, endDate) {
  if (!startDate || !endDate) return '-';

  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffMs = end - start;

  if (diffMs <= 0) return '-';

  const totalMinutes = Math.floor(diffMs / 1000 / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours <= 0) return `${minutes} menit`;
  if (minutes <= 0) return `${hours} jam`;

  return `${hours} jam ${minutes} menit`;
}

function formatDriverTaskListItem(assignment) {
  const plainAssignment = assignment.toJSON();
  const shipment = plainAssignment.shipment;
  const currentRoute = getCurrentRoute(shipment);

  const taskStatus = getDriverTaskStatus(plainAssignment.status, shipment.status);

  return {
    assignment_id: plainAssignment.id,
    shipment_id: shipment.id,
    shipment_code: shipment.shipment_code,
    title: shipment.title,
    description: shipment.description,
    status: taskStatus,
    raw_assignment_status: plainAssignment.status,
    raw_shipment_status: shipment.status,
    variant: getStatusVariant(taskStatus),
    sender: shipment.creator?.fullname || '-',
    sender_phone: shipment.creator?.phone || '-',
    item_count: shipment.items?.length || 0,
    route_count: shipment.routes?.length || 0,
    current_destination: currentRoute?.location?.name || '-',
    current_route: currentRoute
      ? {
          id: currentRoute.id,
          order: currentRoute.route_order,
          status: currentRoute.status,
          recipient: currentRoute.recipient,
          location: currentRoute.location,
        }
      : null,
    assigned_at: plainAssignment.assigned_at,
    pickup_at: plainAssignment.pickup_at,
    completed_at: plainAssignment.completed_at,
    action: getActionLabel(taskStatus),
  };
}

function getNextPendingRoute(shipment) {
  const routes = shipment?.routes || [];

  if (!routes.length) return null;

  const sortedRoutes = [...routes].sort((a, b) => a.route_order - b.route_order);

  return (
    sortedRoutes.find(
      (route) => route.route_order > shipment.current_route_order && route.status !== 'RECEIVED'
    ) || null
  );
}

async function getDriverAssignmentDetail(driverId, assignmentId, transaction = null) {
  const assignment = await ShipmentAssignment.findOne({
    where: {
      id: assignmentId,
      driver_user_id: driverId,
    },
    include: [
      {
        model: Shipment,
        as: 'shipment',
        required: true,
        include: [
          {
            model: ShipmentItem,
            as: 'items',
          },
          {
            model: ShipmentRoute,
            as: 'routes',
            include: [
              {
                model: User,
                as: 'recipient',
                attributes: ['id', 'fullname', 'email', 'phone', 'role'],
              },
              {
                model: OfficeLocation,
                as: 'location',
                attributes: [
                  'id',
                  'name',
                  'code',
                  'address',
                  'building',
                  'floor',
                  'room',
                  'department',
                ],
              },
            ],
          },
        ],
      },
    ],
    transaction,
  });

  if (!assignment) {
    throw new AppError('Tugas driver tidak ditemukan', 404);
  }

  return assignment;
}

function ensureAssignmentCanBeProcessed(assignment) {
  if (['COMPLETED', 'CANCELLED', 'FAILED'].includes(assignment.status)) {
    throw new AppError('Tugas ini sudah tidak bisa diproses', 400);
  }

  if (!assignment.shipment) {
    throw new AppError('Data pengiriman pada tugas ini tidak ditemukan', 404);
  }
}

function getShipmentItemsByCodes(items, itemCodes) {
  if (!itemCodes || itemCodes.length === 0) {
    return items;
  }

  const selectedItems = items.filter((item) => itemCodes.includes(item.item_code));

  if (selectedItems.length !== itemCodes.length) {
    throw new AppError('Salah satu kode barang tidak valid untuk tugas ini', 400);
  }

  return selectedItems;
}

export const getAvailableDriversService = async () => {
  const busyAssignments = await ShipmentAssignment.findAll({
    attributes: ['driver_user_id'],
    where: {
      driver_user_id: {
        [Op.ne]: null,
      },
      status: {
        [Op.notIn]: ['CANCELLED', 'COMPLETED'],
      },
    },
    include: [
      {
        model: Shipment,
        as: 'shipment',
        attributes: ['id', 'status'],
        required: true,
        where: {
          status: {
            [Op.in]: ACTIVE_SHIPMENT_STATUSES,
          },
        },
      },
    ],
    raw: true,
  });

  const busyDriverIds = busyAssignments
    .map((assignment) => assignment.driver_user_id)
    .filter(Boolean);

  const whereCondition = {
    role: 'DRIVER',
  };

  if (busyDriverIds.length > 0) {
    whereCondition.id = {
      [Op.notIn]: busyDriverIds,
    };
  }

  const drivers = await User.findAll({
    where: whereCondition,
    attributes: ['id', 'fullname', 'email', 'phone', 'role'],
    order: [['fullname', 'ASC']],
  });

  return drivers;
};

export const getDriverTasksService = async (driverId) => {
  const assignments = await ShipmentAssignment.findAll({
    where: {
      driver_user_id: driverId,
      status: {
        [Op.notIn]: ['COMPLETED', 'CANCELLED', 'FAILED'],
      },
    },
    include: [
      {
        model: Shipment,
        as: 'shipment',
        required: true,
        attributes: [
          'id',
          'shipment_code',
          'title',
          'description',
          'status',
          'current_route_order',
          'createdAt',
          'updatedAt',
        ],
        include: [
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'fullname', 'phone', 'role'],
          },
          {
            model: ShipmentItem,
            as: 'items',
            attributes: ['id', 'item_code', 'item_name', 'item_type', 'status'],
          },
          {
            model: ShipmentRoute,
            as: 'routes',
            separate: true,
            order: [['route_order', 'ASC']],
            attributes: ['id', 'route_order', 'status', 'notes', 'receive_at'],
            include: [
              {
                model: User,
                as: 'recipient',
                attributes: ['id', 'fullname', 'phone'],
              },
              {
                model: OfficeLocation,
                as: 'location',
                attributes: [
                  'id',
                  'name',
                  'code',
                  'address',
                  'building',
                  'floor',
                  'room',
                  'department',
                ],
              },
            ],
          },
        ],
      },
    ],
    order: [['assigned_at', 'DESC']],
  });

  return assignments.map(formatDriverTaskListItem);
};

export const getDriverTaskDetailService = async (driverId, assignmentId) => {
  const assignment = await ShipmentAssignment.findOne({
    where: {
      id: assignmentId,
      driver_user_id: driverId,
    },
    attributes: [
      'id',
      'shipment_id',
      'driver_user_id',
      'assigned_by',
      'assigned_at',
      'pickup_at',
      'completed_at',
      'status',
      'createdAt',
      'updatedAt',
    ],
    include: [
      {
        model: User,
        as: 'driver',
        attributes: ['id', 'fullname', 'email', 'phone', 'role'],
      },
      {
        model: User,
        as: 'assignedBy',
        attributes: ['id', 'fullname', 'email', 'phone', 'role'],
      },
      {
        model: Shipment,
        as: 'shipment',
        required: true,
        attributes: [
          'id',
          'shipment_code',
          'title',
          'description',
          'is_round_trip',
          'current_route_order',
          'status',
          'createdAt',
          'updatedAt',
        ],
        include: [
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'fullname', 'email', 'phone', 'role'],
          },
          {
            model: ShipmentItem,
            as: 'items',
            separate: true,
            order: [['createdAt', 'ASC']],
            attributes: [
              'id',
              'shipment_id',
              'item_code',
              'item_name',
              'item_type',
              'description',
              'img_item_url',
              'img_qrcode_url',
              'status',
              'createdAt',
            ],
          },
          {
            model: ShipmentRoute,
            as: 'routes',
            separate: true,
            order: [['route_order', 'ASC']],
            attributes: [
              'id',
              'shipment_id',
              'recipient_user_id',
              'office_location_id',
              'route_order',
              'status',
              'receive_at',
              'notes',
            ],
            include: [
              {
                model: User,
                as: 'recipient',
                attributes: ['id', 'fullname', 'email', 'phone', 'role'],
              },
              {
                model: OfficeLocation,
                as: 'location',
                attributes: [
                  'id',
                  'name',
                  'code',
                  'address',
                  'building',
                  'floor',
                  'room',
                  'department',
                  'notes',
                ],
              },
            ],
          },
          {
            model: ShipmentLog,
            as: 'logs',
            separate: true,
            limit: 10,
            order: [['createdAt', 'DESC']],
            attributes: ['id', 'action', 'description', 'createdAt'],
            include: [
              {
                model: User,
                as: 'actor',
                attributes: ['id', 'fullname', 'role'],
              },
            ],
          },
        ],
      },
    ],
  });

  if (!assignment) {
    throw new AppError('Tugas driver tidak ditemukan', 404);
  }

  const plainAssignment = assignment.toJSON();
  const shipment = plainAssignment.shipment;
  const currentRoute = getCurrentRoute(shipment);
  const taskStatus = getDriverTaskStatus(plainAssignment.status, shipment.status);

  return {
    assignment_id: plainAssignment.id,
    assignment_status: plainAssignment.status,
    task_status: taskStatus,
    variant: getStatusVariant(taskStatus),
    action: getActionLabel(taskStatus),
    assigned_at: plainAssignment.assigned_at,
    pickup_at: plainAssignment.pickup_at,
    completed_at: plainAssignment.completed_at,

    driver: plainAssignment.driver,
    assigned_by: plainAssignment.assignedBy,

    shipment: {
      id: shipment.id,
      shipment_code: shipment.shipment_code,
      title: shipment.title,
      description: shipment.description,
      is_round_trip: shipment.is_round_trip,
      status: shipment.status,
      current_route_order: shipment.current_route_order,
      created_at: shipment.createdAt,
      updated_at: shipment.updatedAt,
      creator: shipment.creator,
    },

    summary: {
      item_count: shipment.items?.length || 0,
      route_count: shipment.routes?.length || 0,
    },

    pickup: {
      sender: shipment.creator,
      note: shipment.description,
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

    items: shipment.items || [],
    routes: shipment.routes || [],
    logs: shipment.logs || [],
  };
};

export const getDriverHistoryService = async (driverId) => {
  const assignments = await ShipmentAssignment.findAll({
    where: {
      driver_user_id: driverId,
      [Op.or]: [
        {
          status: {
            [Op.in]: HISTORY_ASSIGNMENT_STATUSES,
          },
        },
        {
          '$shipment.status$': {
            [Op.in]: HISTORY_SHIPMENT_STATUSES,
          },
        },
      ],
    },
    include: [
      {
        model: Shipment,
        as: 'shipment',
        required: true,
        attributes: [
          'id',
          'shipment_code',
          'title',
          'description',
          'status',
          'current_route_order',
          'createdAt',
          'updatedAt',
        ],
        include: [
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'fullname', 'phone', 'role'],
          },
          {
            model: ShipmentItem,
            as: 'items',
            attributes: ['id', 'item_code', 'item_name', 'item_type', 'status'],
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
    const plainAssignment = assignment.toJSON();
    const shipment = plainAssignment.shipment;

    const taskStatus = getDriverTaskStatus(plainAssignment.status, shipment.status);
    const finishedAt = plainAssignment.completed_at || shipment.updatedAt;

    return {
      assignment_id: plainAssignment.id,
      shipment_id: shipment.id,
      shipment_code: shipment.shipment_code,
      title: shipment.title,
      status: taskStatus,
      raw_assignment_status: plainAssignment.status,
      raw_shipment_status: shipment.status,
      variant: getStatusVariant(taskStatus),
      sender: shipment.creator?.fullname || '-',
      item_count: shipment.items?.length || 0,
      route_count: shipment.routes?.length || 0,
      assigned_at: plainAssignment.assigned_at,
      pickup_at: plainAssignment.pickup_at,
      finished_at: finishedAt,
      duration: calculateDuration(plainAssignment.assigned_at, finishedAt),
      note: shipment.status === 'CANCELLED' ? 'Pengiriman dibatalkan' : null,
    };
  });
};

export const getDriverProfileService = async (driverId) => {
  const driver = await User.findOne({
    where: {
      id: driverId,
      role: 'DRIVER',
    },
    attributes: ['id', 'fullname', 'email', 'phone', 'role', 'createdAt'],
  });

  if (!driver) {
    throw new AppError('Profil driver tidak ditemukan', 404);
  }

  const [completed, inProgress, monthlyDone] = await Promise.all([
    ShipmentAssignment.count({
      where: {
        driver_user_id: driverId,
        status: 'COMPLETED',
      },
    }),

    ShipmentAssignment.count({
      where: {
        driver_user_id: driverId,
        status: {
          [Op.in]: ACTIVE_ASSIGNMENT_STATUSES,
        },
      },
    }),

    ShipmentAssignment.count({
      where: {
        driver_user_id: driverId,
        status: 'COMPLETED',
        completed_at: {
          [Op.gte]: Sequelize.literal('DATE_SUB(NOW(), INTERVAL 30 DAY)'),
        },
      },
    }),
  ]);

  return {
    id: driver.id,
    name: driver.fullname,
    fullname: driver.fullname,
    email: driver.email,
    phone: driver.phone,
    role: driver.role,
    status: 'Aktif',
    completed,
    in_progress: inProgress,
    monthly_done: monthlyDone,
    joined_at: driver.createdAt,
  };
};

export const validateDriverScanService = async (driverId, payload) => {
  const { item_code, assignment_id, scan_type = 'VALIDATE', notes } = payload;

  // eslint-disable-next-line no-useless-assignment
  let assignment = null;
  // eslint-disable-next-line no-useless-assignment
  let item = null;

  if (assignment_id) {
    assignment = await getDriverAssignmentDetail(driverId, assignment_id);
    ensureAssignmentCanBeProcessed(assignment);

    item = assignment.shipment.items.find(
      (shipmentItem) => shipmentItem.item_code === item_code
    );

    if (!item) {
      throw new AppError('Barang tidak ditemukan pada tugas driver ini', 404);
    }
  } else {
    item = await ShipmentItem.findOne({
      where: { item_code },
      include: [
        {
          model: Shipment,
          as: 'shipment',
          required: true,
          include: [
            {
              model: ShipmentAssignment,
              as: 'assignments',
              required: true,
              where: {
                driver_user_id: driverId,
                status: {
                  [Op.notIn]: ['COMPLETED', 'CANCELLED', 'FAILED'],
                },
              },
            },
          ],
        },
      ],
    });

    if (!item) {
      throw new AppError('Barang tidak ditemukan atau bukan bagian dari tugas driver ini', 404);
    }

    assignment = item.shipment.assignments[0];
  }

  const scanLog = await ScanLog.create({
    shipment_id: item.shipment_id,
    shipment_item_id: item.id,
    scanned_by_user_id: driverId,
    scan_type,
    scanned_at: new Date(),
    notes: notes || `Scan ${scan_type} untuk barang ${item.item_code}`,
  });

  return {
    valid: true,
    message: 'Barang valid untuk tugas driver ini',
    assignment: {
      id: assignment.id,
      status: assignment.status,
    },
    item: {
      id: item.id,
      shipment_id: item.shipment_id,
      item_code: item.item_code,
      item_name: item.item_name,
      item_type: item.item_type,
      status: item.status,
    },
    scan_log: scanLog,
  };
};

export const confirmDriverPickupService = async (driverId, assignmentId, payload) => {
  const t = await sequelize.transaction();

  try {
    const assignment = await getDriverAssignmentDetail(driverId, assignmentId, t);
    ensureAssignmentCanBeProcessed(assignment);

    const shipment = assignment.shipment;

    if (assignment.pickup_at) {
      throw new AppError('Pickup sudah pernah dikonfirmasi', 400);
    }

    if (shipment.status !== 'DRIVER_ASSIGNED') {
      throw new AppError('Pengiriman belum siap untuk pickup', 400);
    }

    const selectedItems = getShipmentItemsByCodes(shipment.items, payload.item_codes);
    const now = new Date();

    assignment.status = 'IN_TRANSIT';
    assignment.pickup_at = now;
    await assignment.save({ transaction: t });

    shipment.status = 'IN_TRANSIT';
    await shipment.save({ transaction: t });

    await ShipmentItem.update(
      { status: 'PICKED_UP' },
      {
        where: {
          shipment_id: shipment.id,
        },
        transaction: t,
      }
    );

    if (selectedItems.length > 0) {
      await ScanLog.bulkCreate(
        selectedItems.map((item) => ({
          shipment_id: shipment.id,
          shipment_item_id: item.id,
          scanned_by_user_id: driverId,
          scan_type: 'PICKUP',
          scanned_at: now,
          notes: payload.notes || `Barang ${item.item_code} discan saat pickup`,
        })),
        { transaction: t }
      );
    }

    await ShipmentLog.create(
      {
        shipment_id: shipment.id,
        actor_user_id: driverId,
        action: 'PICKUP_CONFIRMED',
        description: payload.notes || 'Driver mengonfirmasi pickup barang.',
      },
      { transaction: t }
    );

    await t.commit();

    return {
      assignment_id: assignment.id,
      shipment_id: shipment.id,
      shipment_code: shipment.shipment_code,
      assignment_status: assignment.status,
      shipment_status: shipment.status,
      pickup_at: assignment.pickup_at,
      scanned_item_count: selectedItems.length,
    };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

export const confirmDriverDeliveryService = async (driverId, assignmentId, payload) => {
  const t = await sequelize.transaction();

  try {
    const assignment = await getDriverAssignmentDetail(driverId, assignmentId, t);
    ensureAssignmentCanBeProcessed(assignment);

    const shipment = assignment.shipment;

    if (!['IN_TRANSIT', 'PARTIAL_DELIVERED'].includes(shipment.status)) {
      throw new AppError('Pengiriman belum berada dalam proses delivery', 400);
    }

    const nextRoute = payload.route_id
      ? shipment.routes.find((route) => route.id === payload.route_id)
      : getNextPendingRoute(shipment);

    if (!nextRoute) {
      throw new AppError('Rute delivery berikutnya tidak ditemukan', 404);
    }

    if (nextRoute.status === 'RECEIVED') {
      throw new AppError('Rute ini sudah pernah dikonfirmasi delivery', 400);
    }

    const expectedRouteOrder = shipment.current_route_order + 1;
    if (nextRoute.route_order !== expectedRouteOrder) {
      throw new AppError(
        `Tidak bisa melewati urutan rute. Rute berikutnya adalah rute ke-${expectedRouteOrder}`,
        400
      );
    }

    const selectedItems = getShipmentItemsByCodes(shipment.items, payload.item_codes);
    const now = new Date();

    nextRoute.status = 'RECEIVED';
    nextRoute.receive_at = now;
    nextRoute.notes = payload.notes || nextRoute.notes;
    await nextRoute.save({ transaction: t });

    const allRoutesReceived = shipment.routes.every(
      (route) => route.status === 'RECEIVED' || route.id === nextRoute.id
    );

    shipment.current_route_order = nextRoute.route_order;
    shipment.status = allRoutesReceived ? 'COMPLETED' : 'PARTIAL_DELIVERED';
    await shipment.save({ transaction: t });

    if (allRoutesReceived) {
      assignment.status = 'COMPLETED';
      assignment.completed_at = now;
    } else {
      assignment.status = 'IN_TRANSIT';
    }

    await assignment.save({ transaction: t });

    if (selectedItems.length > 0) {
      await ScanLog.bulkCreate(
        selectedItems.map((item) => ({
          shipment_id: shipment.id,
          shipment_item_id: item.id,
          scanned_by_user_id: driverId,
          scan_type: 'DELIVERY',
          scanned_at: now,
          notes: payload.notes || `Barang ${item.item_code} discan saat delivery`,
        })),
        { transaction: t }
      );

      await ItemConditionLog.bulkCreate(
        selectedItems.map((item) => ({
          shipment_item_id: item.id,
          shipment_route_id: nextRoute.id,
          checked_by_user_id: driverId,
          condition_status: payload.condition_status || 'GOOD',
          photo_url: payload.photo_url || null,
          notes: payload.notes || null,
        })),
        { transaction: t }
      );
    }

    await ShipmentItem.update(
      {
        status: allRoutesReceived ? 'DELIVERED' : 'IN_TRANSIT',
      },
      {
        where: {
          shipment_id: shipment.id,
        },
        transaction: t,
      }
    );

    await ShipmentLog.create(
      {
        shipment_id: shipment.id,
        actor_user_id: driverId,
        action: allRoutesReceived ? 'DELIVERY_COMPLETED' : 'DELIVERY_CONFIRMED',
        description:
          payload.notes ||
          `Driver mengonfirmasi delivery untuk rute ke-${nextRoute.route_order}.`,
      },
      { transaction: t }
    );

    await t.commit();

    return {
      assignment_id: assignment.id,
      shipment_id: shipment.id,
      shipment_code: shipment.shipment_code,
      assignment_status: assignment.status,
      shipment_status: shipment.status,
      delivered_route: {
        id: nextRoute.id,
        route_order: nextRoute.route_order,
        status: nextRoute.status,
        receive_at: nextRoute.receive_at,
      },
      is_completed: allRoutesReceived,
      scanned_item_count: selectedItems.length,
    };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

export const reportDriverIssueService = async (driverId, assignmentId, payload) => {
  const t = await sequelize.transaction();

  try {
    const assignment = await getDriverAssignmentDetail(driverId, assignmentId, t);
    ensureAssignmentCanBeProcessed(assignment);

    const shipment = assignment.shipment;
    const issueType = payload.issue_type.toUpperCase();
    const now = new Date();

    const relatedItem = payload.item_code
      ? shipment.items.find((item) => item.item_code === payload.item_code)
      : null;

    if (payload.item_code && !relatedItem) {
      throw new AppError('Kode barang tidak ditemukan pada tugas ini', 404);
    }

    const relatedRoute = payload.route_id
      ? shipment.routes.find((route) => route.id === payload.route_id)
      : getNextPendingRoute(shipment);

    if (payload.route_id && !relatedRoute) {
      throw new AppError('Rute tidak ditemukan pada tugas ini', 404);
    }

    assignment.status = 'ISSUE_REPORTED';
    await assignment.save({ transaction: t });

    shipment.status = issueType === 'MISSING' ? 'FAILED' : 'DELAYED';
    await shipment.save({ transaction: t });

    if (relatedItem) {
      await ScanLog.create(
        {
          shipment_id: shipment.id,
          shipment_item_id: relatedItem.id,
          scanned_by_user_id: driverId,
          scan_type: 'ISSUE',
          scanned_at: now,
          notes: payload.notes,
        },
        { transaction: t }
      );
    }

    if (relatedItem && relatedRoute) {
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

    await ShipmentLog.create(
      {
        shipment_id: shipment.id,
        actor_user_id: driverId,
        action: 'ISSUE_REPORTED',
        description: `[${issueType}] ${payload.notes}`,
      },
      { transaction: t }
    );

    await t.commit();

    return {
      assignment_id: assignment.id,
      shipment_id: shipment.id,
      shipment_code: shipment.shipment_code,
      assignment_status: assignment.status,
      shipment_status: shipment.status,
      issue: {
        type: issueType,
        notes: payload.notes,
        item_code: payload.item_code || null,
        route_id: relatedRoute?.id || null,
        photo_url: payload.photo_url || null,
      },
    };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};