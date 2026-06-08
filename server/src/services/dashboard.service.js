import db from '#database/models/index';
import { Op, Sequelize } from 'sequelize';

const { Shipment, ShipmentAssignment, ShipmentRoute, ShipmentItem, User, OfficeLocation, ShipmentLog } = db;

const ACTIVE_SHIPMENT_STATUSES = ['DRIVER_ASSIGNED', 'IN_TRANSIT', 'PARTIAL_DELIVERED'];
const ISSUE_SHIPMENT_STATUSES = ['CANCELLED', 'DELAYED', 'FAILED'];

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

// ================================================

export const getUserDashboardService = async (userId) => {
  const [active_shipments, pending_shipments, complete_shipments, incoming_shipments] =
    await Promise.all([
      Shipment.count({
        where: {
          creator_user_id: userId,
          status: {
            [Op.in]: ['DRIVER_ASSIGNED', 'IN_TRANSIT', 'PARTIAL_DELIVERED'],
          },
        },
      }),

      Shipment.count({
        where: {
          creator_user_id: userId,
          status: 'PENDING',
        },
      }),

      Shipment.count({
        where: {
          creator_user_id: userId,
          status: 'COMPLETED',
        },
      }),

      ShipmentRoute.count({
        where: {
          recipient_user_id: userId,
          status: {
            [Op.in]: ['PENDING', 'DELIVERED'],
          },
        },
      }),
    ]);

  const recentShipments = await Shipment.findAll({
    where: {
      creator_user_id: userId,
      status: {
        [Op.notIn]: ['COMPLETED', 'CANCELLED', 'DELAYED', 'FAILED'],
      },
    },
    limit: 4,
    order: [['createdAt', 'DESC']],
    include: [
      {
        model: ShipmentAssignment,
        as: 'assignments',
        required: false,
        where: {
          status: {
            [Op.notIn]: ['CANCELLED', 'COMPLETED'],
          },
        },
        include: [
          {
            model: User,
            as: 'driver',
            attributes: ['fullname'],
          },
        ],
      },
    ],
  });

  const recentIncomingRoutes = await ShipmentRoute.findAll({
    where: {
      recipient_user_id: userId,
      status: {
        [Op.in]: ['PENDING', 'DELIVERED'],
      },
    },
    limit: 3,
    order: [['createdAt', 'DESC']],
    attributes: ['id', 'shipment_id', 'route_order', 'status', 'createdAt'],
    include: [
      {
        model: OfficeLocation,
        as: 'location',
        attributes: ['name'],
      },
      {
        model: Shipment,
        as: 'shipment',
        attributes: ['id', 'shipment_code', 'title', 'status', 'createdAt'],
        include: [
          {
            model: User,
            as: 'creator',
            attributes: ['fullname'],
          },
        ],
      },
    ],
  });

  const recentShipmentIds = recentShipments.map((shipment) => shipment.id);

  const incomingShipmentIds = recentIncomingRoutes.map((route) => route.shipment_id);

  const allShipmentIds = [...new Set([...recentShipmentIds, ...incomingShipmentIds])];

  const [itemCounts, routeCounts] = await Promise.all([
    ShipmentItem.findAll({
      where: {
        shipment_id: {
          [Op.in]: allShipmentIds,
        },
      },
      attributes: ['shipment_id', [Sequelize.fn('COUNT', Sequelize.col('id')), 'itemCount']],
      group: ['shipment_id'],
      raw: true,
    }),

    ShipmentRoute.findAll({
      where: {
        shipment_id: {
          [Op.in]: allShipmentIds,
        },
      },
      attributes: ['shipment_id', [Sequelize.fn('COUNT', Sequelize.col('id')), 'routeCount']],
      group: ['shipment_id'],
      raw: true,
    }),
  ]);

  const itemCountMap = new Map(
    itemCounts.map((item) => [item.shipment_id, Number(item.itemCount)])
  );

  const routeCountMap = new Map(
    routeCounts.map((route) => [route.shipment_id, Number(route.routeCount)])
  );

  const formattedRecentShipments = recentShipments.map((shipment) => {
    const plainShipment = shipment.get({ plain: true });

    return {
      ...plainShipment,
      itemCount: itemCountMap.get(plainShipment.id) || 0,
      routeCount: routeCountMap.get(plainShipment.id) || 0,
    };
  });

  const formattedRecentIncoming = recentIncomingRoutes.map((route) => {
    const plainRoute = route.get({ plain: true });
    const shipment = plainRoute.shipment;

    return {
      id: plainRoute.id,
      route_order: plainRoute.route_order,
      status: plainRoute.status,
      createdAt: plainRoute.createdAt,
      location: plainRoute.location,
      shipment: {
        ...shipment,
        itemCount: itemCountMap.get(shipment.id) || 0,
        routeCount: routeCountMap.get(shipment.id) || 0,
      },
    };
  });

  return {
    summary: {
      active_shipments,
      pending_shipments,
      complete_shipments,
      incoming_shipments,
    },
    recentShipments: formattedRecentShipments,
    recentIncoming: formattedRecentIncoming,
  };
};

export const getAdminDashboardService = async () => {
  const today = new Date();
  const todayStart = getStartOfDay(today);
  const todayEnd = getEndOfDay(today);

  const [
    totalShipments,
    totalUsers,
    totalDrivers,
    pendingAssignments,
    activeShipments,
    completedShipments,
    issueShipments,
    todayShipments,
  ] = await Promise.all([
    Shipment.count(),

    User.count(),

    User.count({
      where: { role: 'DRIVER' },
    }),

    Shipment.count({
      where: { status: 'PENDING' },
    }),

    Shipment.count({
      where: {
        status: ACTIVE_SHIPMENT_STATUSES,
      },
    }),

    Shipment.count({
      where: { status: 'COMPLETED' },
    }),

    Shipment.count({
      where: {
        status: ISSUE_SHIPMENT_STATUSES,
      },
    }),

    Shipment.count({
      where: {
        createdAt: {
          [Op.between]: [todayStart, todayEnd],
        },
      },
    }),
  ]);

  const weeklyShipments = await Promise.all(
    Array.from({ length: 7 }).map(async (_, index) => {
      const date = new Date();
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

  const recentShipments = await Shipment.findAll({
    limit: 5,
    order: [['createdAt', 'DESC']],
    attributes: [
      'id',
      'shipment_code',
      'title',
      'status',
      'createdAt',
      [
        Sequelize.literal(`(
          SELECT COUNT(*)
          FROM shipment_items
          WHERE shipment_items.shipment_id = Shipment.id
        )`),
        'itemCount',
      ],
      [
        Sequelize.literal(`(
          SELECT COUNT(*)
          FROM shipment_routes
          WHERE shipment_routes.shipment_id = Shipment.id
        )`),
        'routeCount',
      ],
    ],
    include: [
      {
        model: User,
        as: 'creator',
        attributes: ['id', 'fullname', 'role'],
      },
      {
        model: ShipmentAssignment,
        as: 'assignments',
        required: false,
        where: {
          status: {
            [Op.notIn]: ['CANCELLED', 'COMPLETED'],
          },
        },
        include: [
          {
            model: User,
            as: 'driver',
            attributes: ['id', 'fullname', 'phone'],
          },
        ],
      },
    ],
  });

  const recentActivities = await ShipmentLog.findAll({
    limit: 5,
    order: [['createdAt', 'DESC']],
    attributes: ['id', 'action', 'description', 'createdAt'],
    include: [
      {
        model: Shipment,
        as: 'shipment',
        attributes: ['id', 'shipment_code', 'title', 'status'],
      },
      {
        model: User,
        as: 'actor',
        attributes: ['id', 'fullname', 'role'],
      },
    ],
  });

  return {
    summary: {
      totalShipments,
      totalUsers,
      totalDrivers,
      pendingAssignments,
      activeShipments,
      completedShipments,
      issueShipments,
      todayShipments,
    },
    weeklyShipments,
    recentShipments,
    recentActivities,
  };
};

export const getDriverDashboardService = async (driverId) => {
  const [totalTasks, pickupTasks, inTransitTasks, completedTasks, issueTasks] = await Promise.all([
    ShipmentAssignment.count({
      where: {
        driver_user_id: driverId,
      },
    }),

    ShipmentAssignment.count({
      where: {
        driver_user_id: driverId,
        status: 'ASSIGNED',
      },
    }),

    ShipmentAssignment.count({
      where: {
        driver_user_id: driverId,
        status: {
          [Op.in]: ['IN_PROGRESS', 'IN_TRANSIT'],
        },
      },
    }),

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
          [Op.in]: ['ISSUE_REPORTED', 'FAILED', 'CANCELLED'],
        },
      },
    }),
  ]);

  return {
    summary: {
      totalTasks,
      pickupTasks,
      inTransitTasks,
      completedTasks,
      issueTasks,
    },

    stats: [
      {
        label: 'Selesai',
        value: completedTasks,
        description: 'Total pengiriman',
        variant: 'success',
      },
      {
        label: 'Di Jalan',
        value: inTransitTasks,
        description: 'Sedang diantar',
        variant: 'primary',
      },
      {
        label: 'Pickup',
        value: pickupTasks,
        description: 'Menunggu diambil',
        variant: 'warning',
      },
    ],
  };
};
