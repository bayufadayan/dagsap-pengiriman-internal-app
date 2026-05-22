import db from '#database/models/index';
import { generateShipmentCode } from '#utils/shipmentCodeGenerator';

const { Shipment, ShipmentItem, ShipmentRoute, ShipmentLog, sequelize } = db;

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
