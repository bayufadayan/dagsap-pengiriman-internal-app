import db from '#database/models/index';

const { BoxShipment } = db;

export const createBoxShipment = (data, transaction) => {
  return BoxShipment.create(
    {
      box_id: data.box_id,
      shipment_id: data.shipment_id,
      added_by_id: data.added_by_id,
      source: data.source,
    },
    { transaction }
  );
};

export const deleteBoxShipmentByShipmentAndBoxId = (shipmentId, boxId, transaction) => {
  return BoxShipment.destroy({
    where: {
      shipment_id: shipmentId,
      box_id: boxId,
    },
    transaction,
  });
};
