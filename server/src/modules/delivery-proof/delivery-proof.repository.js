import { Op } from 'sequelize';

import db from '#database/models/index';

const { DeliveryProof } = db;

export const findHistoryProofCandidates = (contexts) => {
  if (contexts.length === 0) return [];
  return DeliveryProof.findAll({
    where: {
      [Op.or]: contexts.map(({ shipmentIds, actorIds, start, end }) => ({
        shipment_id: { [Op.in]: shipmentIds },
        uploaded_by_id: { [Op.in]: actorIds },
        created_at: { [Op.gte]: start, [Op.lt]: end },
      })),
    },
    attributes: ['id', 'shipment_id', 'uploaded_by_id', 'file_url', 'notes', 'created_at'],
    order: [['id', 'ASC']],
  });
};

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

export const findByShipmentIds = (shipmentIds) => {
  if (shipmentIds.length === 0) {
    return [];
  }

  return DeliveryProof.findAll({
    where: {
      shipment_id: {
        [Op.in]: shipmentIds,
      },
    },
    attributes: ['id', 'shipment_id', 'file_url', 'created_at'],
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
  });
};
