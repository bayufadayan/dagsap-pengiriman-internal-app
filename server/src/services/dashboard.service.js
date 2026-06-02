import db from '#database/models/index';
import { Op, Sequelize } from 'sequelize';

const { Shipment, ShipmentAssignment, ShipmentRoute, User, OfficeLocation } = db;

export const getUserDashboardService = async (userId) => {
  // 1. Hitung Summary Paralel (Sangat Cepat)
  const [aktif, menunggu, selesai, dibatalkan] = await Promise.all([
    Shipment.count({
      where: {
        creator_user_id: userId,
        status: ['DRIVER_ASSIGNED', 'IN_TRANSIT', 'PARTIAL_DELIVERED'],
      },
    }),
    Shipment.count({
      where: { creator_user_id: userId, status: 'PENDING' },
    }),
    Shipment.count({
      where: { creator_user_id: userId, status: 'COMPLETED' },
    }),
    Shipment.count({
      where: { creator_user_id: userId, status: 'CANCELLED' },
    }),
  ]);

  // 2. Ambil 3 Pengiriman Terbaru (Limit 3)
  const recentShipments = await Shipment.findAll({
    where: { creator_user_id: userId },
    limit: 3,
    order: [['createdAt', 'DESC']],
    attributes: {
      include: [
        [
          Sequelize.literal(
            `(SELECT COUNT(*) FROM shipment_items WHERE shipment_items.shipment_id = Shipment.id)`
          ),
          'itemCount',
        ],
        [
          Sequelize.literal(
            `(SELECT COUNT(*) FROM shipment_routes WHERE shipment_routes.shipment_id = Shipment.id)`
          ),
          'routeCount',
        ],
      ],
    },
    include: [
      {
        model: ShipmentAssignment,
        as: 'assignments',
        required: false,
        where: { status: { [Op.notIn]: ['CANCELLED', 'COMPLETED'] } },
        include: [{ model: User, as: 'driver', attributes: ['fullname'] }],
      },
    ],
  });

  // 3. Ambil 3 Penerimaan Terbaru (Limit 3)
  const recentIncoming = await Shipment.findAll({
    limit: 3,
    order: [['createdAt', 'DESC']],
    attributes: {
      include: [
        [
          Sequelize.literal(
            `(SELECT COUNT(*) FROM shipment_items WHERE shipment_items.shipment_id = Shipment.id)`
          ),
          'itemCount',
        ],
      ],
    },
    include: [
      {
        model: User,
        as: 'creator',
        attributes: ['fullname'],
      },
      {
        model: ShipmentRoute,
        as: 'routes',
        where: { recipient_user_id: userId },
        attributes: ['route_order', 'status'],
        include: [{ model: OfficeLocation, as: 'location', attributes: ['name'] }],
      },
    ],
  });

  return {
    summary: { aktif, menunggu, selesai, dibatalkan },
    recentShipments,
    recentIncoming,
  };
};
