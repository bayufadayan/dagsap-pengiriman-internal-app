import { BOXES_STATUS } from '#constants/enums.constants';

import db from '#database/models/index';

import { AppError } from '#errors/app.error';

import { buildBoxWhere } from './box.helpers.js';
import {
  boxAttributes,
  boxListInclude,
  boxLocationInclude,
  boxNewestOrder,
  boxShipmentCollectionInclude,
  boxShipmentCollectionOrder,
  incomingBoxOrder,
  openBoxOrder,
  openBoxShipmentInclude,
} from './box.includes.js';

const { Box, BoxShipment } = db;

/**
 * Functions:
 * - searchBoxesService
 * - getOpenBoxService
 * - getBoxShipmentsService
 * - getIncomingBoxesService
 */

export const searchBoxesService = async (query) => {
  return Box.findAll({
    where: buildBoxWhere(query),
    include: boxListInclude,
    order: boxNewestOrder,
    limit: 10,
  });
};

export const getOpenBoxService = async ({
  location_id,
  date,
  options = {},
}) => {
  return Box.findAll({
    where: {
      location_id,
      box_date: date,
      status: BOXES_STATUS.OPEN,
      locked_at: null,
    },
    include: openBoxShipmentInclude,
    order: openBoxOrder,
    transaction: options.transaction,
    lock: options.transaction ? options.transaction.LOCK.UPDATE : undefined,
  });
};

export const getBoxShipmentsService = async (
  boxId,
  { active_only = true, transaction } = {}
) => {
  const box = await Box.findByPk(boxId, {
    attributes: boxAttributes,
    include: boxLocationInclude,
  });

  if (!box) {
    throw new AppError('Box tidak ditemukan', 404);
  }

  const where = { box_id: box.id };

  if (active_only) {
    where.removed_at = null;
  }

  const boxShipments = await BoxShipment.findAll({
    where,
    include: boxShipmentCollectionInclude,
    order: boxShipmentCollectionOrder,
    transaction,
  });

  return {
    box,
    active_only,
    total: boxShipments.length,
    box_shipments: boxShipments,
  };
};

export const getIncomingBoxesService = async (query = {}) => {
  const { location_id } = query;

  if (!location_id) {
    throw new AppError('location_id lokasi tujuan wajib diisi', 400);
  }

  const incomingBoxInclude = boxListInclude.map((includeItem) => {
    if (includeItem.as !== 'driverTrip') {
      return includeItem;
    }

    return {
      ...includeItem,
      required: true,
      where: {
        to_location_id: location_id,
      },
    };
  });

  return Box.findAll({
    where: buildBoxWhere({
      q: query.q,
      status: query.status,
      box_date: query.box_date,
    }),
    include: incomingBoxInclude,
    order: incomingBoxOrder,
    limit: 10,
  });
};
