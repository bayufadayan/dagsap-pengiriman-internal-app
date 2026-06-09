import { Op } from 'sequelize';

import db from '#database/models/index';
import {
  ASSIGNMENT_STATUS,
  RECIPIENT_STATUS,
  SHIPMENT_STATUS,
} from '#constants/enums.constants';

import {
  getAllShipmentsService,
  getMyShipmentsService,
  getIncomingShipmentsService,
} from '#services/shipment.service';

import {
  getDriverTasksService,
  getDriverHistoryService,
} from '#services/driver.service';

const {
  Shipment,
  Recipient,
  Assignment,
  User,
  ShipmentLog,
} = db;

const ACTIVE_SHIPMENT_STATUSES = [
  SHIPMENT_STATUS.DRIVER_ASSIGNED,
  SHIPMENT_STATUS.ON_DELIVERY,
  SHIPMENT_STATUS.PARTIAL_DELIVERED,
];

const ACTIVE_ASSIGNMENT_STATUSES = [
  ASSIGNMENT_STATUS.ASSIGNED,
  ASSIGNMENT_STATUS.IN_PROGRESS,
];

const DEFAULT_DASHBOARD_LIMIT = 5;

const getStartOfDay = (date) => {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
};

const getEndOfDay = (date) => {
  const result = new Date(date);
  result.setHours(23, 59, 59, 999);
  return result;
};

const buildDashboardListQuery = ({ status, q, page, limit }) => {
  return {
    status,
    q: q || '',
    page: page || 1,
    limit: limit || DEFAULT_DASHBOARD_LIMIT,
  };
};

const getWeeklyShipments = async () => {
  const today = new Date();

  return Promise.all(
    Array.from({ length: 7 }).map(async (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));

      const startDate = getStartOfDay(date);
      const endDate = getEndOfDay(date);

      const total = await Shipment.count({
        where: {
          createdAt: {
            [Op.between]: [startDate, endDate],
          },
        },
      });

      return {
        date: startDate.toISOString().slice(0, 10),
        total,
      };
    })
  );
};

const getRecentActivities = async () => {
  return ShipmentLog.findAll({
    limit: DEFAULT_DASHBOARD_LIMIT,
    order: [['createdAt', 'DESC']],
    attributes: [
      'id',
      'shipment_id',
      'actor_user_id',
      'action',
      'description',
      'createdAt',
      'updatedAt',
    ],
    include: [
      {
        model: Shipment,
        as: 'shipment',
        attributes: [
          'id',
          'shipment_code',
          'creator_user_id',
          'title',
          'description',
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
        ],
      },
      {
        model: User,
        as: 'actor',
        attributes: ['id', 'fullname', 'email', 'phone', 'role'],
      },
    ],
  });
};

export const getUserDashboardService = async (userId, query = {}) => {
  const listQuery = buildDashboardListQuery(query);

  const [
    active_shipments,
    pending_shipments,
    complete_shipments,
    incoming_shipments,
    shipments,
    incoming,
  ] = await Promise.all([
    Shipment.count({
      where: {
        creator_user_id: userId,
        status: {
          [Op.in]: ACTIVE_SHIPMENT_STATUSES,
        },
      },
    }),

    Shipment.count({
      where: {
        creator_user_id: userId,
        status: SHIPMENT_STATUS.PENDING,
      },
    }),

    Shipment.count({
      where: {
        creator_user_id: userId,
        status: SHIPMENT_STATUS.COMPLETED,
      },
    }),

    Recipient.count({
      where: {
        recipient_user_id: userId,
        status: RECIPIENT_STATUS.PENDING,
      },
    }),

    getMyShipmentsService(userId, listQuery),
    getIncomingShipmentsService(userId, listQuery),
  ]);

  return {
    summary: {
      active_shipments,
      pending_shipments,
      complete_shipments,
      incoming_shipments,
    },

    // Bentuk response mengikuti GET /api/shipments/my
    shipments,

    // Bentuk response mengikuti GET /api/shipments/incoming
    incoming,
  };
};

export const getAdminDashboardService = async (query = {}) => {
  const today = new Date();
  const todayStart = getStartOfDay(today);
  const todayEnd = getEndOfDay(today);
  const listQuery = buildDashboardListQuery(query);

  const [
    totalShipments,
    totalUsers,
    totalDrivers,
    pendingAssignments,
    activeShipments,
    completedShipments,
    cancelledShipments,
    todayShipments,
    activeAssignments,
    weeklyShipments,
    shipments,
    recentActivities,
  ] = await Promise.all([
    Shipment.count(),

    User.count(),

    User.count({
      where: {
        role: 'DRIVER',
        is_active: true,
      },
    }),

    Shipment.count({
      where: {
        status: SHIPMENT_STATUS.PENDING,
      },
    }),

    Shipment.count({
      where: {
        status: {
          [Op.in]: ACTIVE_SHIPMENT_STATUSES,
        },
      },
    }),

    Shipment.count({
      where: {
        status: SHIPMENT_STATUS.COMPLETED,
      },
    }),

    Shipment.count({
      where: {
        status: SHIPMENT_STATUS.CANCELLED,
      },
    }),

    Shipment.count({
      where: {
        createdAt: {
          [Op.between]: [todayStart, todayEnd],
        },
      },
    }),

    Assignment.count({
      where: {
        status: {
          [Op.in]: ACTIVE_ASSIGNMENT_STATUSES,
        },
      },
    }),

    getWeeklyShipments(),

    // Bentuk response mengikuti GET /api/shipments
    getAllShipmentsService(listQuery),

    getRecentActivities(),
  ]);

  return {
    summary: {
      totalShipments,
      totalUsers,
      totalDrivers,
      pendingAssignments,
      activeAssignments,
      activeShipments,
      completedShipments,
      cancelledShipments,
      issueShipments: cancelledShipments,
      todayShipments,
    },

    weeklyShipments,

    // Bentuk response mengikuti GET /api/shipments
    shipments,

    recentActivities,
  };
};

export const getDriverDashboardService = async (user, query = {}) => {
  const limit = query.limit || DEFAULT_DASHBOARD_LIMIT;

  const [
    totalTasks,
    pickupTasks,
    inTransitTasks,
    completedTasks,
    cancelledTasks,
    activeTasks,
    historyTasks,
  ] = await Promise.all([
    Assignment.count({
      where: {
        driver_user_id: user.id,
      },
    }),

    Assignment.count({
      where: {
        driver_user_id: user.id,
        status: ASSIGNMENT_STATUS.ASSIGNED,
      },
    }),

    Assignment.count({
      where: {
        driver_user_id: user.id,
        status: ASSIGNMENT_STATUS.IN_PROGRESS,
      },
    }),

    Assignment.count({
      where: {
        driver_user_id: user.id,
        status: ASSIGNMENT_STATUS.COMPLETED,
      },
    }),

    Assignment.count({
      where: {
        driver_user_id: user.id,
        status: ASSIGNMENT_STATUS.CANCELLED,
      },
    }),

    // Bentuk response mengikuti GET /api/drivers/tasks
    getDriverTasksService(user),

    // Bentuk response mengikuti GET /api/drivers/history
    getDriverHistoryService(user),
  ]);

  return {
    summary: {
      totalTasks,
      pickupTasks,
      inTransitTasks,
      completedTasks,
      cancelledTasks,
      issueTasks: cancelledTasks,
    },

    stats: [
      {
        label: 'Pickup',
        value: pickupTasks,
        description: 'Menunggu diambil',
        variant: 'warning',
      },
      {
        label: 'Di Jalan',
        value: inTransitTasks,
        description: 'Sedang diantar',
        variant: 'primary',
      },
      {
        label: 'Selesai',
        value: completedTasks,
        description: 'Total selesai',
        variant: 'success',
      },
    ],

    tasks: activeTasks.slice(0, limit),
    history: historyTasks.slice(0, limit),
  };
};
