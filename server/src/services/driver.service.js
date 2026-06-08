import { Op } from 'sequelize';

import db from '#database/models/index';
import { AppError } from '#errors/app.error';

import {
  ASSIGNMENT_STATUS,
  ITEM_ROUTE_STATUS,
  ITEM_STATUS,
  ROUTE_STATUS,
  SHIPMENT_STATUS,
} from '#constants/enums.constants';

const {
  Shipment,
  Route,
  Recipient,
  Item,
  ItemRoute,
  Assignment,
  User,
  OfficeLocation,
  ShipmentLog,
  ScanLog,
  DeliveryProof,
  sequelize,
} = db;

const ACTIVE_ASSIGNMENT_STATUSES = [
  ASSIGNMENT_STATUS.ASSIGNED,
  ASSIGNMENT_STATUS.IN_PROGRESS,
];

const FINAL_ASSIGNMENT_STATUSES = [
  ASSIGNMENT_STATUS.COMPLETED,
  ASSIGNMENT_STATUS.CANCELLED,
];

const creatorInclude = {
  model: User,
  as: 'creator',
  attributes: ['id', 'fullname', 'email', 'phone', 'role'],
};

const driverInclude = {
  model: User,
  as: 'driver',
  attributes: ['id', 'fullname', 'email', 'phone', 'role'],
};

const assignedByInclude = {
  model: User,
  as: 'assignedBy',
  attributes: ['id', 'fullname', 'email', 'phone', 'role'],
};

const locationInclude = {
  model: OfficeLocation,
  as: 'location',
  attributes: ['id', 'name', 'code', 'address'],
};

const pickupScannedByInclude = {
  model: User,
  as: 'pickupScannedBy',
  attributes: ['id', 'fullname'],
};

const deliveryScannedByInclude = {
  model: User,
  as: 'deliveryScannedBy',
  attributes: ['id', 'fullname'],
};

const itemRouteInclude = {
  model: ItemRoute,
  as: 'itemRoutes',
  required: false,
  include: [pickupScannedByInclude, deliveryScannedByInclude],
};

// const recipientInclude = {
//   model: Recipient,
//   as: 'recipients',
//   required: false,
//   include: [
//     {
//       model: User,
//       as: 'recipientUser',
//       attributes: ['id', 'fullname', 'email', 'phone'],
//     },
//     {
//       model: Item,
//       as: 'items',
//       required: false,
//       include: [itemRouteInclude],
//     },
//   ],
// };

// const routeDetailInclude = {
//   model: Route,
//   as: 'routes',
//   required: false,
//   include: [locationInclude, recipientInclude],
// };

const shipmentTaskInclude = {
  model: Shipment,
  as: 'shipment',
  attributes: [
    'id',
    'shipment_code',
    'creator_user_id',
    'title',
    'description',
    'status',
    'createdAt',
    'updatedAt',
  ],
  include: [
    creatorInclude,
    {
      model: Route,
      as: 'routes',
      required: false,
      include: [
        locationInclude,
        {
          model: Recipient,
          as: 'recipients',
          required: false,
          attributes: [
            'id',
            'route_id',
            'recipient_user_id',
            'name',
            'notes',
            'status',
            'received_at',
          ],
        },
      ],
    },
  ],
};

// const shipmentDetailInclude = {
//   model: Shipment,
//   as: 'shipment',
//   attributes: [
//     'id',
//     'shipment_code',
//     'creator_user_id',
//     'title',
//     'description',
//     'status',
//     'createdAt',
//     'updatedAt',
//   ],
//   include: [
//     creatorInclude,
//     routeDetailInclude,
//     {
//       model: Item,
//       as: 'items',
//       required: false,
//       include: [
//         {
//           model: Recipient,
//           as: 'recipient',
//           attributes: [
//             'id',
//             'route_id',
//             'recipient_user_id',
//             'name',
//             'notes',
//             'status',
//             'received_at',
//           ],
//         },
//         itemRouteInclude,
//       ],
//     },
//     {
//       model: ShipmentLog,
//       as: 'logs',
//       required: false,
//       include: [
//         {
//           model: User,
//           as: 'actor',
//           attributes: ['id', 'fullname', 'email', 'role'],
//         },
//       ],
//     },
//   ],
// };

const uniqueValues = (values) => {
  return [...new Set(values.filter(Boolean))];
};

async function writeShipmentLog(
  shipmentId,
  actorId,
  action,
  description,
  transaction = null
) {
  let safeActorId = null;

  if (actorId) {
    const actor = await User.findByPk(actorId, {
      attributes: ['id'],
      transaction,
    });

    if (actor) {
      safeActorId = actor.id;
    }
  }

  await ShipmentLog.create(
    {
      shipment_id: shipmentId,
      actor_user_id: safeActorId,
      action,
      description,
    },
    { transaction }
  );
}

async function createScanLog(
  {
    shipmentId,
    routeId = null,
    itemId = null,
    itemRouteId = null,
    scannedByUserId,
    scanType,
    notes = null,
  },
  transaction = null
) {
  await ScanLog.create(
    {
      shipment_id: shipmentId,
      route_id: routeId,
      item_id: itemId,
      item_route_id: itemRouteId,
      scanned_by_user_id: scannedByUserId,
      scan_type: scanType,
      notes,
    },
    { transaction }
  );
}

function assertDriverAccess(assignment, user) {
  if (!assignment) {
    throw new AppError('Tugas driver tidak ditemukan', 404);
  }

  if (user.role === 'DRIVER' && assignment.driver_user_id !== user.id) {
    throw new AppError('Anda tidak memiliki akses ke tugas ini', 403);
  }
}

function assertDriverOwnsAssignment(assignment, driverUserId) {
  if (!assignment) {
    throw new AppError('Tugas driver tidak ditemukan', 404);
  }

  if (assignment.driver_user_id !== driverUserId) {
    throw new AppError('Anda tidak memiliki akses ke tugas ini', 403);
  }
}

function assertAssignmentActionable(assignment) {
  if (FINAL_ASSIGNMENT_STATUSES.includes(assignment.status)) {
    throw new AppError(
      'Tugas yang sudah selesai atau dibatalkan tidak dapat diproses',
      400
    );
  }

  if (
    assignment.shipment &&
    [SHIPMENT_STATUS.CANCELLED, SHIPMENT_STATUS.COMPLETED].includes(
      assignment.shipment.status
    )
  ) {
    throw new AppError(
      'Pengiriman yang sudah selesai atau dibatalkan tidak dapat diproses',
      400
    );
  }
}

async function getAssignmentForAction(
  assignmentId,
  driverUserId,
  transaction = null
) {
  const assignment = await Assignment.findByPk(assignmentId, {
    transaction,
    include: [
      {
        model: Shipment,
        as: 'shipment',
        attributes: ['id', 'shipment_code', 'title', 'status'],
      },
    ],
  });

  assertDriverOwnsAssignment(assignment, driverUserId);
  assertAssignmentActionable(assignment);

  return assignment;
}

async function getDetailedAssignment(assignmentId) {
  const assignment = await Assignment.findByPk(assignmentId, {
    attributes: [
      'id',
      'shipment_id',
      'driver_user_id',
      'assigned_by',
      'assigned_at',
      'pickup_at',
      'completed_at',
      'status',
      'cancellation_reason',
      'createdAt',
      'updatedAt',
    ],
    include: [
      {
        model: User,
        as: 'driver',
        attributes: ['id', 'fullname', 'email', 'phone', 'role'],
      },
      {
        model: User,
        as: 'assignedBy',
        attributes: ['id', 'fullname', 'email', 'role'],
      },
      {
        model: Shipment,
        as: 'shipment',
        attributes: [
          'id',
          'shipment_code',
          'creator_user_id',
          'title',
          'description',
          'status',
          'createdAt',
          'updatedAt',
        ],
        include: [
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'fullname', 'email', 'phone', 'role'],
          },
          {
            model: Route,
            as: 'routes',
            attributes: [
              'id',
              'shipment_id',
              'office_location_id',
              'route_order',
              'status',
              'receive_at',
              'notes',
              'createdAt',
              'updatedAt',
            ],
            include: [
              {
                model: OfficeLocation,
                as: 'location',
                attributes: ['id', 'name', 'code', 'address'],
              },
              {
                model: Recipient,
                as: 'recipients',
                attributes: [
                  'id',
                  'route_id',
                  'recipient_user_id',
                  'name',
                  'notes',
                  'status',
                  'received_at',
                  'createdAt',
                  'updatedAt',
                ],
                include: [
                  {
                    model: User,
                    as: 'recipientUser',
                    attributes: ['id', 'fullname', 'email', 'phone'],
                  },
                  {
                    model: Item,
                    as: 'items',
                    attributes: [
                      'id',
                      'shipment_id',
                      'recipient_id',
                      'item_code',
                      'item_name',
                      'item_type',
                      'description',
                      'img_item_url',
                      'img_qrcode_url',
                      'is_round_trip',
                      'status',
                      'createdAt',
                      'updatedAt',
                    ],
                    include: [
                      {
                        model: ItemRoute,
                        as: 'itemRoutes',
                        required: false,
                        attributes: [
                          'id',
                          'item_id',
                          'route_id',
                          'is_scanned_pickup',
                          'pickup_scanned_at',
                          'pickup_scanned_by_user_id',
                          'is_scanned_delivery',
                          'delivery_scanned_at',
                          'delivery_scanned_by_user_id',
                          'status',
                          'createdAt',
                          'updatedAt',
                        ],
                        include: [
                          {
                            model: User,
                            as: 'pickupScannedBy',
                            attributes: ['id', 'fullname'],
                          },
                          {
                            model: User,
                            as: 'deliveryScannedBy',
                            attributes: ['id', 'fullname'],
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
              {
                model: DeliveryProof,
                as: 'deliveryProof',
                required: false,
                attributes: [
                  'id',
                  'route_id',
                  'driver_user_id',
                  'photo_url',
                  'createdAt',
                  'updatedAt',
                ],
              },
            ],
          },
          {
            model: ShipmentLog,
            as: 'logs',
            required: false,
            attributes: [
              'id',
              'shipment_id',
              'actor_user_id',
              'action',
              'description',
              'createdAt',
              'updatedAt',
            ],
            include: [
              {
                model: User,
                as: 'actor',
                attributes: ['id', 'fullname', 'email', 'role'],
              },
            ],
          },
        ],
      },
    ],
    order: [
      [
        { model: Shipment, as: 'shipment' },
        { model: Route, as: 'routes' },
        'route_order',
        'ASC',
      ],
      [
        { model: Shipment, as: 'shipment' },
        { model: Route, as: 'routes' },
        { model: Recipient, as: 'recipients' },
        'createdAt',
        'ASC',
      ],
      [
        { model: Shipment, as: 'shipment' },
        { model: Route, as: 'routes' },
        { model: Recipient, as: 'recipients' },
        { model: Item, as: 'items' },
        'createdAt',
        'ASC',
      ],
      [
        { model: Shipment, as: 'shipment' },
        { model: ShipmentLog, as: 'logs' },
        'createdAt',
        'ASC',
      ],
    ],
  });

  if (!assignment) {
    throw new AppError('Data tugas tidak ditemukan', 404);
  }

  return assignment;
}

async function getRouteForDelivery(shipmentId, routeId, itemCodes, transaction) {
  if (routeId) {
    const route = await Route.findOne({
      where: {
        id: routeId,
        shipment_id: shipmentId,
      },
      transaction,
    });

    if (!route) {
      throw new AppError('Rute pengiriman tidak ditemukan pada tugas ini', 404);
    }

    return route;
  }

  const itemRoutes = await ItemRoute.findAll({
    attributes: ['route_id'],
    include: [
      {
        model: Item,
        as: 'item',
        required: true,
        where: {
          shipment_id: shipmentId,
          item_code: {
            [Op.in]: itemCodes,
          },
        },
        attributes: [],
      },
    ],
    transaction,
  });

  const routeIds = uniqueValues(itemRoutes.map((itemRoute) => itemRoute.route_id));

  if (routeIds.length === 0) {
    throw new AppError('Barang tidak ditemukan pada tugas ini', 404);
  }

  if (routeIds.length > 1) {
    throw new AppError(
      'route_id wajib dikirim jika barang berasal dari beberapa rute',
      400
    );
  }

  const route = await Route.findOne({
    where: {
      id: routeIds[0],
      shipment_id: shipmentId,
    },
    transaction,
  });

  if (!route) {
    throw new AppError('Rute pengiriman tidak ditemukan pada tugas ini', 404);
  }

  return route;
}

async function getItemsByCodes(shipmentId, itemCodes, transaction) {
  const normalizedItemCodes = uniqueValues(itemCodes);

  const items = await Item.findAll({
    where: {
      shipment_id: shipmentId,
      item_code: {
        [Op.in]: normalizedItemCodes,
      },
    },
    include: [
      {
        model: Recipient,
        as: 'recipient',
        include: [
          {
            model: Route,
            as: 'route',
            attributes: ['id', 'shipment_id', 'route_order', 'status'],
          },
        ],
      },
      itemRouteInclude,
    ],
    transaction,
  });

  if (items.length !== normalizedItemCodes.length) {
    const foundCodes = items.map((item) => item.item_code);
    const notFoundCodes = normalizedItemCodes.filter(
      (itemCode) => !foundCodes.includes(itemCode)
    );

    throw new AppError(
      `Barang tidak ditemukan pada tugas ini: ${notFoundCodes.join(', ')}`,
      404
    );
  }

  return items;
}

function getPrimaryItemRoute(item) {
  const routeId = item.recipient?.route_id;
  const itemRoute = item.itemRoutes?.find(
    (currentItemRoute) => currentItemRoute.route_id === routeId
  );

  if (!itemRoute) {
    throw new AppError(
      `Data tracking rute untuk barang ${item.item_code} tidak ditemukan`,
      404
    );
  }

  return itemRoute;
}

async function refreshShipmentProgress(shipmentId, assignmentId, transaction) {
  const totalItemRoutes = await ItemRoute.count({
    include: [
      {
        model: Item,
        as: 'item',
        required: true,
        where: {
          shipment_id: shipmentId,
        },
      },
    ],
    transaction,
  });

  const deliveredItemRoutes = await ItemRoute.count({
    where: {
      is_scanned_delivery: true,
    },
    include: [
      {
        model: Item,
        as: 'item',
        required: true,
        where: {
          shipment_id: shipmentId,
        },
      },
    ],
    transaction,
  });

  if (totalItemRoutes > 0 && deliveredItemRoutes === totalItemRoutes) {
    await Shipment.update(
      {
        status: SHIPMENT_STATUS.COMPLETED,
      },
      {
        where: { id: shipmentId },
        transaction,
      }
    );

    await Assignment.update(
      {
        status: ASSIGNMENT_STATUS.COMPLETED,
        completed_at: new Date(),
      },
      {
        where: { id: assignmentId },
        transaction,
      }
    );

    return SHIPMENT_STATUS.COMPLETED;
  }

  if (deliveredItemRoutes > 0) {
    await Shipment.update(
      {
        status: SHIPMENT_STATUS.PARTIAL_DELIVERED,
      },
      {
        where: { id: shipmentId },
        transaction,
      }
    );

    await Assignment.update(
      {
        status: ASSIGNMENT_STATUS.IN_PROGRESS,
      },
      {
        where: { id: assignmentId },
        transaction,
      }
    );

    return SHIPMENT_STATUS.PARTIAL_DELIVERED;
  }

  return null;
}

// GET /api/drivers/available
export const getAvailableDriversService = async () => {
  const activeAssignments = await Assignment.findAll({
    where: {
      driver_user_id: {
        [Op.ne]: null,
      },
      status: {
        [Op.in]: ACTIVE_ASSIGNMENT_STATUSES,
      },
    },
    attributes: ['driver_user_id'],
    group: ['driver_user_id'],
  });

  const busyDriverIds = activeAssignments.map(
    (assignment) => assignment.driver_user_id
  );

  const where = {
    role: 'DRIVER',
    is_active: true,
  };

  if (busyDriverIds.length > 0) {
    where.id = {
      [Op.notIn]: busyDriverIds,
    };
  }

  return User.findAll({
    where,
    attributes: [
      'id',
      'employee_id',
      'fullname',
      'email',
      'phone',
      'role',
      'default_location_id',
      'is_active',
    ],
    include: [
      {
        model: OfficeLocation,
        as: 'defaultLocation',
        attributes: ['id', 'name', 'code', 'address'],
      },
    ],
    order: [['fullname', 'ASC']],
  });
};

// GET /api/drivers/tasks
export const getDriverTasksService = async (user) => {
  const where = {
    status: {
      [Op.in]: ACTIVE_ASSIGNMENT_STATUSES,
    },
  };

  if (user.role === 'DRIVER') {
    where.driver_user_id = user.id;
  }

  return Assignment.findAll({
    where,
    include: [
      driverInclude,
      assignedByInclude,
      shipmentTaskInclude,
    ],
    order: [['assigned_at', 'DESC'], ['createdAt', 'DESC']],
  });
};

// GET /api/drivers/tasks/:assignmentId
export const getDriverTaskDetailService = async (assignmentId, user) => {
  const assignment = await getDetailedAssignment(assignmentId);

  assertDriverAccess(assignment, user);

  return assignment;
};

// POST /api/drivers/tasks/:assignmentId/scan
export const scanItemService = async (assignmentId, driverUserId, payload) => {
  const transaction = await sequelize.transaction();

  try {
    const assignment = await getAssignmentForAction(
      assignmentId,
      driverUserId,
      transaction
    );

    const item = await Item.findOne({
      where: {
        shipment_id: assignment.shipment_id,
        item_code: payload.item_code,
      },
      include: [
        {
          model: Recipient,
          as: 'recipient',
          include: [
            {
              model: Route,
              as: 'route',
              attributes: ['id', 'route_order', 'status'],
            },
          ],
        },
        itemRouteInclude,
      ],
      transaction,
    });

    if (!item) {
      throw new AppError('Barang tidak ditemukan pada tugas ini', 404);
    }

    const selectedItemRoute = payload.route_id
      ? item.itemRoutes?.find((itemRoute) => itemRoute.route_id === payload.route_id)
      : getPrimaryItemRoute(item);

    if (!selectedItemRoute) {
      throw new AppError('Barang tidak terdaftar pada rute yang dipilih', 404);
    }

    await createScanLog(
      {
        shipmentId: assignment.shipment_id,
        routeId: selectedItemRoute.route_id,
        itemId: item.id,
        itemRouteId: selectedItemRoute.id,
        scannedByUserId: driverUserId,
        scanType: 'VALIDATE',
        notes: payload.notes || `Validasi scan ${payload.item_code}`,
      },
      transaction
    );

    await transaction.commit();

    return {
      valid: true,
      item,
      itemRoute: selectedItemRoute,
      message: 'Barang valid untuk tugas driver ini',
    };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

// POST /api/drivers/tasks/:assignmentId/confirm-pickup
export const confirmPickupService = async (assignmentId, driverUserId, payload) => {
  const transaction = await sequelize.transaction();

  try {
    const assignment = await getAssignmentForAction(
      assignmentId,
      driverUserId,
      transaction
    );

    const items = await getItemsByCodes(
      assignment.shipment_id,
      payload.item_codes,
      transaction
    );

    for (const item of items) {
      const itemRoute = getPrimaryItemRoute(item);

      await itemRoute.update(
        {
          is_scanned_pickup: true,
          pickup_scanned_at: itemRoute.pickup_scanned_at || new Date(),
          pickup_scanned_by_user_id:
            itemRoute.pickup_scanned_by_user_id || driverUserId,
          status: itemRoute.is_scanned_delivery
            ? ITEM_ROUTE_STATUS.DELIVERED
            : ITEM_ROUTE_STATUS.SCANNED_PICKUP,
        },
        { transaction }
      );

      await item.update(
        {
          status: item.status === ITEM_STATUS.DELIVERED
            ? ITEM_STATUS.DELIVERED
            : ITEM_STATUS.PICKED_UP,
        },
        { transaction }
      );

      await createScanLog(
        {
          shipmentId: assignment.shipment_id,
          routeId: itemRoute.route_id,
          itemId: item.id,
          itemRouteId: itemRoute.id,
          scannedByUserId: driverUserId,
          scanType: 'PICKUP',
          notes: payload.notes || `Pickup barang ${item.item_code}`,
        },
        transaction
      );
    }

    await assignment.update(
      {
        status: ASSIGNMENT_STATUS.IN_PROGRESS,
        pickup_at: assignment.pickup_at || new Date(),
      },
      { transaction }
    );

    await Shipment.update(
      {
        status: SHIPMENT_STATUS.ON_DELIVERY,
      },
      {
        where: {
          id: assignment.shipment_id,
        },
        transaction,
      }
    );

    const routeIds = uniqueValues(
      items.map((item) => getPrimaryItemRoute(item).route_id)
    );

    await Route.update(
      {
        status: ROUTE_STATUS.IN_PROGRESS,
      },
      {
        where: {
          id: routeIds,
          status: ROUTE_STATUS.PENDING,
        },
        transaction,
      }
    );

    await writeShipmentLog(
      assignment.shipment_id,
      driverUserId,
      'PICKUP_CONFIRMED',
      `Pickup dikonfirmasi untuk ${items.length} barang.`,
      transaction
    );

    await transaction.commit();

    return getDetailedAssignment(assignmentId);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

// POST /api/drivers/tasks/:assignmentId/confirm-delivery
export const confirmDeliveryService = async (
  assignmentId,
  driverUserId,
  payload
) => {
  const transaction = await sequelize.transaction();

  try {
    const assignment = await getAssignmentForAction(
      assignmentId,
      driverUserId,
      transaction
    );

    const route = await getRouteForDelivery(
      assignment.shipment_id,
      payload.route_id,
      payload.item_codes,
      transaction
    );

    const normalizedItemCodes = uniqueValues(payload.item_codes);

    const items = await Item.findAll({
      where: {
        shipment_id: assignment.shipment_id,
        item_code: {
          [Op.in]: normalizedItemCodes,
        },
      },
      include: [
        {
          model: ItemRoute,
          as: 'itemRoutes',
          required: true,
          where: {
            route_id: route.id,
          },
        },
      ],
      transaction,
    });

    if (items.length !== normalizedItemCodes.length) {
      const foundCodes = items.map((item) => item.item_code);
      const notFoundCodes = normalizedItemCodes.filter(
        (itemCode) => !foundCodes.includes(itemCode)
      );

      throw new AppError(
        `Barang tidak ditemukan pada rute ini: ${notFoundCodes.join(', ')}`,
        404
      );
    }

    for (const item of items) {
      const itemRoute = item.itemRoutes?.[0];

      if (!itemRoute) {
        throw new AppError(
          `Data tracking rute untuk barang ${item.item_code} tidak ditemukan`,
          404
        );
      }

      if (!itemRoute.is_scanned_pickup) {
        throw new AppError(
          `Barang ${item.item_code} belum dikonfirmasi pickup`,
          400
        );
      }

      await itemRoute.update(
        {
          is_scanned_delivery: true,
          delivery_scanned_at: itemRoute.delivery_scanned_at || new Date(),
          delivery_scanned_by_user_id:
            itemRoute.delivery_scanned_by_user_id || driverUserId,
          status: ITEM_ROUTE_STATUS.DELIVERED,
        },
        { transaction }
      );

      await item.update(
        {
          status: ITEM_STATUS.DELIVERED,
        },
        { transaction }
      );

      await createScanLog(
        {
          shipmentId: assignment.shipment_id,
          routeId: route.id,
          itemId: item.id,
          itemRouteId: itemRoute.id,
          scannedByUserId: driverUserId,
          scanType: 'DELIVERY',
          notes:
            payload.notes ||
            `Delivery barang ${item.item_code} - kondisi ${payload.condition_status}`,
        },
        transaction
      );
    }

    if (payload.photo_url) {
      const existingProof = await DeliveryProof.findOne({
        where: {
          route_id: route.id,
          driver_user_id: driverUserId,
        },
        transaction,
      });

      if (existingProof) {
        await existingProof.update(
          {
            photo_url: payload.photo_url,
          },
          { transaction }
        );
      } else {
        await DeliveryProof.create(
          {
            route_id: route.id,
            driver_user_id: driverUserId,
            photo_url: payload.photo_url,
          },
          { transaction }
        );
      }
    }

    const remainingRouteItems = await ItemRoute.count({
      where: {
        route_id: route.id,
        is_scanned_delivery: false,
      },
      transaction,
    });

    if (remainingRouteItems === 0) {
      await route.update(
        {
          status: ROUTE_STATUS.DELIVERED,
        },
        { transaction }
      );
    } else {
      await route.update(
        {
          status: ROUTE_STATUS.IN_PROGRESS,
        },
        { transaction }
      );
    }

    const newShipmentStatus = await refreshShipmentProgress(
      assignment.shipment_id,
      assignment.id,
      transaction
    );

    await writeShipmentLog(
      assignment.shipment_id,
      driverUserId,
      'DELIVERY_CONFIRMED',
      `Delivery dikonfirmasi untuk ${items.length} barang pada rute ${route.route_order}.`,
      transaction
    );

    await transaction.commit();

    return {
      assignment: await getDetailedAssignment(assignmentId),
      shipment_status: newShipmentStatus,
    };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

// POST /api/drivers/tasks/:assignmentId/report-issue
export const reportIssueService = async (assignmentId, driverUserId, payload) => {
  const transaction = await sequelize.transaction();

  try {
    const assignment = await getAssignmentForAction(
      assignmentId,
      driverUserId,
      transaction
    );

    let route = null;
    let item = null;
    let itemRoute = null;

    if (payload.route_id) {
      route = await Route.findOne({
        where: {
          id: payload.route_id,
          shipment_id: assignment.shipment_id,
        },
        transaction,
      });

      if (!route) {
        throw new AppError('Rute pengiriman tidak ditemukan pada tugas ini', 404);
      }
    }

    if (payload.item_code) {
      item = await Item.findOne({
        where: {
          shipment_id: assignment.shipment_id,
          item_code: payload.item_code,
        },
        include: [itemRouteInclude],
        transaction,
      });

      if (!item) {
        throw new AppError('Barang tidak ditemukan pada tugas ini', 404);
      }

      if (route) {
        itemRoute = item.itemRoutes?.find(
          (currentItemRoute) => currentItemRoute.route_id === route.id
        );

        if (!itemRoute) {
          throw new AppError('Barang tidak terdaftar pada rute yang dipilih', 404);
        }
      } else {
        itemRoute = item.itemRoutes?.[0] || null;
      }
    }

    const issueNotes = [
      `Tipe masalah: ${payload.issue_type}`,
      payload.notes,
      payload.photo_url ? `Foto: ${payload.photo_url}` : null,
    ]
      .filter(Boolean)
      .join(' | ');

    await createScanLog(
      {
        shipmentId: assignment.shipment_id,
        routeId: route?.id || itemRoute?.route_id || null,
        itemId: item?.id || null,
        itemRouteId: itemRoute?.id || null,
        scannedByUserId: driverUserId,
        scanType: 'ISSUE',
        notes: issueNotes,
      },
      transaction
    );

    await writeShipmentLog(
      assignment.shipment_id,
      driverUserId,
      'ISSUE_REPORTED',
      issueNotes,
      transaction
    );

    await transaction.commit();

    return getDetailedAssignment(assignmentId);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

// GET /api/drivers/history
export const getDriverHistoryService = async (user) => {
  const where = {
    status: {
      [Op.in]: [
        ASSIGNMENT_STATUS.COMPLETED,
        ASSIGNMENT_STATUS.CANCELLED,
      ],
    },
  };

  if (user.role === 'DRIVER') {
    where.driver_user_id = user.id;
  }

  return Assignment.findAll({
    where,
    include: [
      driverInclude,
      assignedByInclude,
      shipmentTaskInclude,
    ],
    order: [['completed_at', 'DESC'], ['updatedAt', 'DESC']],
  });
};
