import { Op } from 'sequelize';
import db from '#database/models/index';

const { Shipment, ShipmentAssignment, ShipmentRoute, ShipmentLog, User, OfficeLocation } = db;

const ACTIVE_SHIPMENT_STATUSES = ['DRIVER_ASSIGNED', 'IN_TRANSIT', 'PARTIAL_DELIVERED'];

const getProgressPercentage = (routes = []) => {
  if (!routes.length) return 0;

  const receivedRoutes = routes.filter((route) => route.status === 'RECEIVED').length;

  return Math.round((receivedRoutes / routes.length) * 100);
};

const getCurrentRoute = (shipment) => {
  const routes = shipment.routes || [];

  if (!routes.length) return null;

  const nextRoute = routes.find((route) => route.route_order > shipment.current_route_order);

  return nextRoute || routes[routes.length - 1];
};

const getCurrentPositionText = (shipment) => {
  const currentRoute = getCurrentRoute(shipment);

  if (shipment.status === 'DRIVER_ASSIGNED') {
    return 'Driver sudah diplot, menunggu proses pickup';
  }

  if (!currentRoute?.location) {
    return 'Lokasi belum tersedia';
  }

  if (shipment.status === 'IN_TRANSIT') {
    return `Menuju ${currentRoute.location.name}`;
  }

  if (shipment.status === 'PARTIAL_DELIVERED') {
    return `Menuju tujuan berikutnya: ${currentRoute.location.name}`;
  }

  return currentRoute.location.name;
};

export const getMonitoringShipmentsService = async () => {
  const shipments = await Shipment.findAll({
    where: {
      status: {
        [Op.in]: ACTIVE_SHIPMENT_STATUSES,
      },
    },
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
        model: ShipmentAssignment,
        as: 'assignments',
        separate: true,
        where: {
          status: {
            [Op.notIn]: ['CANCELLED', 'COMPLETED'],
          },
        },
        required: false,
        include: [
          {
            model: User,
            as: 'driver',
            attributes: ['id', 'fullname', 'phone', 'role'],
          },
        ],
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
            attributes: ['id', 'fullname', 'phone'],
          },
          {
            model: OfficeLocation,
            as: 'location',
            attributes: ['id', 'name', 'code', 'building', 'floor', 'room', 'department'],
          },
        ],
      },
      {
        model: ShipmentLog,
        as: 'logs',
        separate: true,
        limit: 1,
        order: [['createdAt', 'DESC']],
        include: [
          {
            model: User,
            as: 'actor',
            attributes: ['id', 'fullname', 'role'],
          },
        ],
      },
    ],
    order: [['updatedAt', 'DESC']],
  });

  return shipments.map((shipment) => {
    const plainShipment = shipment.toJSON();

    const activeAssignment = plainShipment.assignments?.[0] || null;
    const driver = activeAssignment?.driver || null;
    const lastLog = plainShipment.logs?.[0] || null;
    const progress = getProgressPercentage(plainShipment.routes);

    return {
      id: plainShipment.id,
      shipmentId: plainShipment.shipment_code,
      title: plainShipment.title,
      status: plainShipment.status,
      creator: plainShipment.creator,
      driver,
      currentPos: getCurrentPositionText(plainShipment),
      progress,
      progressText: `${progress}%`,
      currentRouteOrder: plainShipment.current_route_order,
      totalRoutes: plainShipment.routes?.length || 0,
      routes: plainShipment.routes || [],
      lastActivity: lastLog,
      lastUpdate: plainShipment.updatedAt,
      createdAt: plainShipment.createdAt,
    };
  });
};
