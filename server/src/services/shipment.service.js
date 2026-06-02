import db from '#database/models/index';
import { AppError } from '#errors/app.error';
import {
  generateShipmentCode,
  generateItemCode,
} from '#utils/shipmentCodeGenerator';

const { Shipment, ShipmentItem, ShipmentRoute, ShipmentLog, User, OfficeLocation, sequelize } = db;

export const createShipmentService = async (creatorUserId, payload) => {
  const t = await sequelize.transaction();

  try {
    const recipientIds = payload.routes.map((route) => route.recipient_user_id);
    const officeLocationIds = payload.routes.map((route) => route.office_location_id);

    const existingRecipientsCount = await User.count({
      where: {
        id: recipientIds,
      },
      transaction: t,
    });

    if (existingRecipientsCount !== new Set(recipientIds).size) {
      throw new AppError('Salah satu penerima tidak ditemukan', 404);
    }

    const existingLocationsCount = await OfficeLocation.count({
      where: {
        id: officeLocationIds,
        is_active: true,
      },
      transaction: t,
    });

    if (existingLocationsCount !== new Set(officeLocationIds).size) {
      throw new AppError('Salah satu lokasi tujuan tidak ditemukan atau tidak aktif', 404);
    }

    const newShipment = await Shipment.create(
      {
        shipment_code: generateShipmentCode(),
        creator_user_id: creatorUserId,
        title: payload.title,
        description: payload.description || null,
        is_round_trip: payload.is_round_trip,
        status: 'PENDING',
        current_route_order: 0,
      },
      { transaction: t }
    );

    const itemsData = payload.items.map((item) => ({
      shipment_id: newShipment.id,
      item_code: generateItemCode(),
      item_name: item.item_name,
      item_type: item.item_type?.toUpperCase() || 'PACKAGE',
      description: item.description || null,
      img_item_url: item.photo_url || null,
      status: 'PENDING',
    }));

    await ShipmentItem.bulkCreate(itemsData, { transaction: t });

    const routesData = payload.routes.map((route, index) => ({
      shipment_id: newShipment.id,
      recipient_user_id: route.recipient_user_id,
      office_location_id: route.office_location_id,
      route_order: index + 1,
      notes: route.notes || null,
      status: 'PENDING',
    }));

    await ShipmentRoute.bulkCreate(routesData, { transaction: t });

    await ShipmentLog.create(
      {
        shipment_id: newShipment.id,
        actor_user_id: creatorUserId,
        action: 'CREATED',
        description: 'Resi pengiriman baru berhasil diinisialisasi.',
      },
      { transaction: t }
    );

    await t.commit();

    return newShipment;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

export const getAllShipmentsService = async () => {
  const shipments = await Shipment.findAll({
    order: [['createdAt', 'DESC']],
    include: [
      {
        model: User,
        as: 'creator',
        attributes: ['id', 'fullname', 'role'],
      },
    ],
  });

  return shipments;
};

export const getShipmentByCodeService = async (shipmentCode) => {
  const shipment = await Shipment.findOne({
    where: { shipment_code: shipmentCode },
    include: [
      {
        model: User,
        as: 'creator',
        attributes: ['id', 'fullname', 'role'],
      },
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
            attributes: ['id', 'fullname', 'email', 'phone'],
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
      {
        model: ShipmentLog,
        as: 'logs',
        include: [
          {
            model: User,
            as: 'actor',
            attributes: ['id', 'fullname'],
          },
        ],
      },
    ],
    order: [
      [[{ model: ShipmentRoute, as: 'routes' }, 'route_order', 'ASC']],
      [[{ model: ShipmentLog, as: 'logs' }, 'createdAt', 'DESC']],
    ],
  });

  return shipment;
};
