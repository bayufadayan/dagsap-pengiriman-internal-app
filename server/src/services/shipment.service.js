import db from '#database/models/index';
import {
  generateShipmentCode,
  generateItemCode,
  generateBarcode,
} from '#utils/shipmentCodeGenerator';

const { Shipment, ShipmentItem, ShipmentRoute, ShipmentLog, User, sequelize } = db;

export const createShipmentService = async (creatorUserId, payload) => {
  const t = await sequelize.transaction();

  try {
    const newShipment = await Shipment.create(
      {
        shipment_code: generateShipmentCode(),
        creator_user_id: creatorUserId,
        title: payload.title,
        description: payload.description,
        is_round_trip: payload.is_round_trip,
        status: 'PENDING',
        current_route_order: 0,
      },
      { transaction: t }
    );

    const itemsData = payload.items.map((item) => ({
      ...item,
      shipment_id: newShipment.id,
      item_code: generateItemCode(),
      barcode_value: generateBarcode(),
      status: 'PENDING',
    }));
    await ShipmentItem.bulkCreate(itemsData, { transaction: t });

    const routesData = payload.routes.map((route, index) => ({
      ...route,
      shipment_id: newShipment.id,
      route_order: index,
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
      { model: User, as: 'creator', attributes: ['id', 'fullname', 'role'] },
      { model: ShipmentItem, as: 'items' },
      {
        model: ShipmentRoute,
        as: 'routes',
        include: [{ model: User, as: 'recipient', attributes: ['id', 'fullname'] }],
      },
      {
        model: ShipmentLog,
        as: 'logs',
        include: [{ model: User, as: 'actor', attributes: ['id', 'fullname'] }],
      },
    ],
    order: [
      [[{ model: ShipmentRoute, as: 'routes' }, 'route_order', 'ASC']],
      [[{ model: ShipmentLog, as: 'logs' }, 'createdAt', 'DESC']],
    ],
  });

  return shipment;
};
