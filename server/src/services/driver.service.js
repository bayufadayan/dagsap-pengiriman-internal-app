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
} = db;

const ACTIVE_ASSIGNMENT_STATUSES = ['ASSIGNED', 'IN_PROGRESS', 'PICKUP', 'IN_TRANSIT'];
const ACTIVE_SHIPMENT_STATUSES = ['DRIVER_ASSIGNED', 'IN_TRANSIT', 'PARTIAL_DELIVERED'];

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

  if (shipmentStatus === 'IN_TRANSIT' || shipmentStatus === 'PARTIAL_DELIVERED') {
    return 'Diantar';
  }

  return 'Pickup';
}

function getStatusVariant(status) {
  if (status === 'Selesai') return 'success';
  if (status === 'Diantar') return 'primary';
  if (status === 'Dibatalkan') return 'danger';
  return 'warning';
}

function getActionLabel(status) {
  if (status === 'Selesai') return 'Lihat Riwayat';
  if (status === 'Diantar') return 'Lihat Detail Tujuan';
  if (status === 'Dibatalkan') return 'Tugas Dibatalkan';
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
