import { col, fn, literal,Op } from 'sequelize';

import {
  BOXES_STATUS,
  LOCATION_FLOW_TYPE,
  SHIPMENT_STATUS,
} from '#constants/enums.constants';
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

const { Box, BoxShipment, DriverTrip, Location, Shipment, sequelize } = db;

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

export const getManualPickupOptionsService = async ({
  destination_location_id: destinationLocationId,
  origin_location_id: originLocationId,
  q,
  page,
  limit,
}) => {
  const destinationLocation = await Location.findOne({
    where: { id: destinationLocationId, is_active: true },
    attributes: ['id', 'name', 'code'],
  });

  if (!destinationLocation) {
    throw new AppError('Lokasi tujuan tidak ditemukan atau tidak aktif', 404);
  }

  const offset = (page - 1) * limit;
  const finalShipmentStatuses = [
    SHIPMENT_STATUS.COMPLETED,
    SHIPMENT_STATUS.CANCELLED,
  ];
  const activeShipmentBoxIds = literal(`(
    SELECT DISTINCT active_box_shipments.box_id
    FROM box_shipments AS active_box_shipments
    INNER JOIN shipments AS active_shipments
      ON active_shipments.id = active_box_shipments.shipment_id
    WHERE active_box_shipments.removed_at IS NULL
      AND active_shipments.status NOT IN (${finalShipmentStatuses
        .map((status) => sequelize.escape(status))
        .join(', ')})
  )`);

  const { rows, count } = await Box.findAndCountAll({
    where: {
      ...buildBoxWhere({ q, location_id: originLocationId }),
      id: { [Op.in]: activeShipmentBoxIds },
      '$driverTrip.id$': { [Op.is]: null },
      [Op.and]: [
        { location_id: { [Op.ne]: destinationLocationId } },
        {
          [Op.or]: [
            { destination_location_id: null },
            { destination_location_id: destinationLocationId },
          ],
        },
        {
          [Op.or]: [
            { status: BOXES_STATUS.LOCKED },
            {
              status: BOXES_STATUS.OPEN,
              '$location.location_flow_type$': LOCATION_FLOW_TYPE.PIC_LESS,
            },
          ],
        },
      ],
    },
    attributes: [
      'id',
      'code',
      'name',
      'location_id',
      'destination_location_id',
      'box_date',
      'status',
      'locked_at',
    ],
    include: [
      {
        model: Location,
        as: 'location',
        attributes: [
          'id',
          'name',
          'code',
          'location_flow_type',
          'pickup_assignment_mode',
        ],
        required: true,
        where: { is_active: true },
      },
      {
        model: Location,
        as: 'destinationLocation',
        attributes: ['id', 'name', 'code'],
        required: false,
      },
      {
        model: DriverTrip,
        as: 'driverTrip',
        attributes: [],
        required: false,
      },
    ],
    distinct: true,
    order: [
      [{ model: Location, as: 'location' }, 'name', 'ASC'],
      ['code', 'ASC'],
    ],
    limit,
    offset,
    subQuery: false,
  });

  const boxIds = rows.map((box) => box.id);
  const shipmentCounts = boxIds.length
    ? await BoxShipment.findAll({
        where: {
          box_id: { [Op.in]: boxIds },
          removed_at: null,
        },
        attributes: [
          'box_id',
          [fn('COUNT', col('BoxShipment.id')), 'shipment_count'],
        ],
        include: [
          {
            model: Shipment,
            as: 'shipment',
            attributes: [],
            required: true,
            where: { status: { [Op.notIn]: finalShipmentStatuses } },
          },
        ],
        group: ['box_id'],
        raw: true,
      })
    : [];
  const shipmentCountByBoxId = new Map(
    shipmentCounts.map((item) => [item.box_id, Number(item.shipment_count)])
  );
  const effectiveDestination = destinationLocation.toJSON();

  return {
    rows: rows.map((box) => {
      const plainBox = box.toJSON();
      const boxDestination = plainBox.destinationLocation || null;

      return {
        id: plainBox.id,
        code: plainBox.code,
        name: plainBox.name,
        status: plainBox.status,
        box_date: plainBox.box_date,
        locked_at: plainBox.locked_at,
        shipment_count: shipmentCountByBoxId.get(plainBox.id) || 0,
        origin: plainBox.location,
        box_destination: boxDestination,
        effective_destination: boxDestination || effectiveDestination,
        destination_source: boxDestination ? 'box' : 'driver_selection',
      };
    }),
    pagination: {
      page,
      limit,
      totalData: count,
      totalPage: Math.ceil(count / limit),
    },
  };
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
