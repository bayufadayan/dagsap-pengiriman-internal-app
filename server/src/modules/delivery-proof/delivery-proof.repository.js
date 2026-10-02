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

export const createDeliveryProof = (
  { shipmentId, uploadedById, fileUrl, notes },
  transaction
) => {
  return DeliveryProof.create(
    {
      shipment_id: shipmentId,
      uploaded_by_id: uploadedById,
      file_url: fileUrl,
      notes,
    },
    {
      transaction,
    }
  );
};
