import db from '#database/models/index';

const { DeliveryProof } = db;

export const findAllByShipmentId = (shipmentId) => {
  return DeliveryProof.findAll({
    where: {
      shipment_id: shipmentId,
    },
    attributes: ['id', 'file_url', 'notes', 'created_at'],
    include: [
      {
        association: 'uploadedBy',
        attributes: ['name'],
      },
    ],
    order: [
      ['created_at', 'ASC'],
      ['id', 'ASC'],
    ],
  });
};
