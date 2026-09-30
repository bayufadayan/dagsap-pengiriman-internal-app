import db from '#database/models/index';

const { ShipmentItem } = db;

export const bulkCreateShipmentItems = async (
  shipmentId,
  items,
  transaction
) => {
  if (items.length === 0) {
    return [];
  }

  const itemRows = items.map((item, index) => ({
    shipment_id: shipmentId,
    position: index + 1,
    item_name: item.item_name,
    quantity: item.quantity,
    description: item.description ?? null,
    img_item_url: item.img_item_url ?? null,
  }));

  await ShipmentItem.bulkCreate(itemRows, {
    validate: true,
    transaction,
  });

  return ShipmentItem.findAll({
    where: { shipment_id: shipmentId },
    order: [['position', 'ASC']],
    transaction,
  });
};
