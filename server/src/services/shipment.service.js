import { Op, Sequelize } from 'sequelize';

import db from '#database/models/index';
import { AppError } from '#errors/app.error';
import {
  ASSIGNMENT_STATUS,
  ITEM_ROUTE_STATUS,
  ITEM_STATUS,
  RECIPIENT_STATUS,
  ROUTE_STATUS,
  SHIPMENT_STATUS,
} from '#constants/enums.constants';
import {
  generateShipmentCode,
  generateItemCode,
} from '#utils/shipmentCodeGenerator';
import { generateAndSaveQRCode } from '#utils/qrCodeGenerator';

const { Shipment, Route, Recipient, Item, ItemRoute, ShipmentLog, Assignment, User, OfficeLocation, sequelize } = db;

const creatorInclude = {
  model: User,
  as: 'creator',
  attributes: ['id', 'fullname', 'email', 'phone', 'role'],
};

const activeAssignmentInclude = {
  model: Assignment,
  as: 'assignments',
  required: false,
  where: {
    status: {
      [Op.notIn]: [
        ASSIGNMENT_STATUS.CANCELLED,
        ASSIGNMENT_STATUS.COMPLETED,
      ],
    },
  },
  include: [
    {
      model: User,
      as: 'driver',
      attributes: ['id', 'fullname', 'phone'],
    },
  ],
};

const itemCountLiteral = [
  Sequelize.literal(
    '(SELECT COUNT(*) FROM items WHERE items.shipment_id = Shipment.id)'
  ),
  'itemCount',
];

const routeCountLiteral = [
  Sequelize.literal(
    '(SELECT COUNT(*) FROM routes WHERE routes.shipment_id = Shipment.id)'
  ),
  'routeCount',
];

const normalizeText = (value) => {
  return String(value || '')
    .trim()
    .toLowerCase();
};

async function writeLog(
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

async function assertActiveOfficeLocation(officeLocationId, transaction) {
  const location = await OfficeLocation.findOne({
    where: {
      id: officeLocationId,
      is_active: true,
    },
    transaction,
  });

  if (!location) {
    throw new AppError(
      'Salah satu lokasi tujuan tidak ditemukan atau tidak aktif',
      404
    );
  }

  return location;
}

async function resolveRecipientUser(recipientPayload, officeLocationId, transaction) {
  if (recipientPayload.recipient_user_id) {
    const user = await User.findOne({
      where: {
        id: recipientPayload.recipient_user_id,
        default_location_id: officeLocationId,
        is_active: true,
      },
      attributes: ['id', 'fullname'],
      transaction,
    });

    if (!user) {
      throw new AppError(
        'Salah satu penerima tidak ditemukan di lokasi tujuan tersebut',
        404
      );
    }

    return user;
  }

  const users = await User.findAll({
    where: {
      default_location_id: officeLocationId,
      is_active: true,
    },
    attributes: ['id', 'fullname'],
    transaction,
  });

  const matchedUser = users.find((user) => {
    return normalizeText(user.fullname) === normalizeText(recipientPayload.name);
  });

  if (!matchedUser) {
    throw new AppError(
      `Penerima "${recipientPayload.name}" tidak terdaftar di lokasi tujuan tersebut`,
      400
    );
  }

  return matchedUser;
}

export const createShipmentService = async (creatorUserId, payload) => {
  const transaction = await sequelize.transaction();

  try {
    const shipmentCode = await generateShipmentCode(Shipment);

    const shipment = await Shipment.create(
      {
        shipment_code: shipmentCode,
        creator_user_id: creatorUserId,
        title: payload.title,
        description: payload.description,
        status: SHIPMENT_STATUS.PENDING,
      },
      { transaction }
    );

    let globalItemIndex = 0;

    for (let routeIndex = 0; routeIndex < payload.routes.length; routeIndex++) {
      const routePayload = payload.routes[routeIndex];

      await assertActiveOfficeLocation(
        routePayload.office_location_id,
        transaction
      );

      const route = await Route.create(
        {
          shipment_id: shipment.id,
          office_location_id: routePayload.office_location_id,
          route_order: routeIndex + 1,
          status: ROUTE_STATUS.PENDING,
          receive_at: null,
          notes: routePayload.notes,
        },
        { transaction }
      );

      for (const recipientPayload of routePayload.recipients) {
        const recipientUser = await resolveRecipientUser(
          recipientPayload,
          routePayload.office_location_id,
          transaction
        );

        const recipient = await Recipient.create(
          {
            route_id: route.id,
            recipient_user_id: recipientUser.id,
            name: recipientUser.fullname,
            notes: recipientPayload.notes,
            status: RECIPIENT_STATUS.PENDING,
            received_at: null,
          },
          { transaction }
        );

        for (const itemPayload of recipientPayload.items) {
          const itemCode = generateItemCode({
            shipmentCode,
            itemType: itemPayload.item_type,
            itemIndex: globalItemIndex,
          });

          const qrCodeUrl = await generateAndSaveQRCode(itemCode);

          const item = await Item.create(
            {
              shipment_id: shipment.id,
              recipient_id: recipient.id,
              item_code: itemCode,
              item_name: itemPayload.item_name,
              item_type: itemPayload.item_type,
              description: itemPayload.description,
              img_item_url: itemPayload.img_item_url,
              img_qrcode_url: qrCodeUrl,
              is_round_trip: itemPayload.is_round_trip,
              status: ITEM_STATUS.PENDING,
            },
            { transaction }
          );

          await ItemRoute.create(
            {
              item_id: item.id,
              route_id: route.id,
              is_scanned_pickup: false,
              pickup_scanned_at: null,
              pickup_scanned_by_user_id: null,
              is_scanned_delivery: false,
              delivery_scanned_at: null,
              delivery_scanned_by_user_id: null,
              status: ITEM_ROUTE_STATUS.PENDING,
            },
            { transaction }
          );

          globalItemIndex++;
        }
      }
    }

    await writeLog(
      shipment.id,
      creatorUserId,
      'CREATED',
      'Resi pengiriman baru berhasil dibuat.',
      transaction
    );

    await transaction.commit();

    return getShipmentByIdService(shipment.id);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

export const getAllShipmentsService = async ({ status, q, page, limit }) => {
  const offset = (page - 1) * limit;

  const where = {};

  if (status) {
    where.status = status;
  }

  if (q) {
    where[Op.or] = [
      {
        shipment_code: {
          [Op.like]: `%${q}%`,
        },
      },
      {
        title: {
          [Op.like]: `%${q}%`,
        },
      },
      {
        '$creator.fullname$': {
          [Op.like]: `%${q}%`,
        },
      },
    ];
  }

  const { rows: shipments, count: totalItems } = await Shipment.findAndCountAll({
    where,
    limit,
    offset,
    distinct: true,
    subQuery: false,
    order: [['createdAt', 'DESC']],
    attributes: [
      'id',
      'shipment_code',
      'creator_user_id',
      'title',
      'description',
      'status',
      'createdAt',
      'updatedAt',
      itemCountLiteral,
      routeCountLiteral,
    ],
    include: [
      {
        ...creatorInclude,
        required: false,
      },
      activeAssignmentInclude,
    ],
  });

  return {
    shipments,
    pagination: {
      page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
    },
    filters: {
      status: status || null,
      q: q || '',
    },
  };
};

export const getShipmentByIdService = async (shipmentId) => {
  const shipment = await Shipment.findByPk(shipmentId, {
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
      activeAssignmentInclude,
      {
        model: Route,
        as: 'routes',
        include: [
          {
            model: OfficeLocation,
            as: 'location',
            attributes: ['id', 'name', 'code', 'address'],
          },
          {
            model: Recipient,
            as: 'recipients',
            include: [
              {
                model: User,
                as: 'recipientUser',
                attributes: ['id', 'fullname', 'email', 'phone'],
              },
              {
                model: Item,
                as: 'items',
                include: [
                  {
                    model: ItemRoute,
                    as: 'itemRoutes',
                    include: [
                      {
                        model: Route,
                        as: 'route',
                        attributes: [
                          'id',
                          'office_location_id',
                          'route_order',
                          'status',
                        ],
                      },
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
        ],
      },
      {
        model: Item,
        as: 'items',
        include: [
          {
            model: Recipient,
            as: 'recipient',
            attributes: [
              'id',
              'recipient_user_id',
              'name',
              'notes',
              'status',
              'received_at',
            ],
          },
          {
            model: ItemRoute,
            as: 'itemRoutes',
          },
        ],
      },
      {
        model: ShipmentLog,
        as: 'logs',
        include: [
          {
            model: User,
            as: 'actor',
            attributes: ['id', 'fullname', 'email', 'role'],
          },
        ],
      },
    ],
    order: [
      [{ model: Route, as: 'routes' }, 'route_order', 'ASC'],
      [
        { model: Route, as: 'routes' },
        { model: Recipient, as: 'recipients' },
        'createdAt',
        'ASC',
      ],
      [
        { model: Route, as: 'routes' },
        { model: Recipient, as: 'recipients' },
        { model: Item, as: 'items' },
        'createdAt',
        'ASC',
      ],
      [{ model: ShipmentLog, as: 'logs' }, 'createdAt', 'ASC'],
    ],
  });

  if (!shipment) {
    throw new AppError('Data resi tidak ditemukan', 404);
  }

  return shipment;
};

export const updateShipmentService = async (shipmentId, payload, actorId) => {
  const transaction = await sequelize.transaction();

  try {
    const shipment = await Shipment.findByPk(shipmentId, {
      transaction,
    });

    if (!shipment) {
      throw new AppError('Data resi tidak ditemukan', 404);
    }

    const updateData = {};

    if (Object.prototype.hasOwnProperty.call(payload, 'title')) {
      updateData.title = payload.title;
    }

    if (Object.prototype.hasOwnProperty.call(payload, 'description')) {
      updateData.description = payload.description;
    }

    if (Object.prototype.hasOwnProperty.call(payload, 'status')) {
      updateData.status = payload.status;
    }

    if (Object.keys(updateData).length === 0) {
      throw new AppError('Tidak ada data yang diperbarui', 400);
    }

    await shipment.update(updateData, { transaction });

    await writeLog(
      shipment.id,
      actorId,
      'UPDATED',
      'Data resi diperbarui.',
      transaction
    );

    await transaction.commit();

    return getShipmentByIdService(shipment.id);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

export const deleteShipmentService = async (shipmentId, actorId) => {
  const transaction = await sequelize.transaction();

  try {
    const shipment = await Shipment.findByPk(shipmentId, {
      transaction,
    });

    if (!shipment) {
      throw new AppError('Data resi tidak ditemukan', 404);
    }

    if (shipment.status !== SHIPMENT_STATUS.PENDING) {
      throw new AppError(
        'Hanya resi berstatus PENDING yang dapat dihapus',
        400
      );
    }

    await writeLog(
      shipment.id,
      actorId,
      'DELETED',
      'Resi pengiriman dihapus.',
      transaction
    );

    await shipment.destroy({ transaction });

    await transaction.commit();
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const buildShipmentListWhere = ({ status, q }) => {
  const where = {};

  if (status) {
    where.status = status;
  }

  if (q) {
    where[Op.or] = [
      {
        shipment_code: {
          [Op.like]: `%${q}%`,
        },
      },
      {
        title: {
          [Op.like]: `%${q}%`,
        },
      },
      {
        '$creator.fullname$': {
          [Op.like]: `%${q}%`,
        },
      },
    ];
  }

  return where;
};

export const getMyShipmentsService = async (userId, { status, q, page, limit }) => {
  const offset = (page - 1) * limit;

  const where = {
    creator_user_id: userId,
    ...buildShipmentListWhere({ status, q }),
  };

  const { rows: shipments, count: totalItems } = await Shipment.findAndCountAll({
    where,
    limit,
    offset,
    distinct: true,
    subQuery: false,
    order: [['createdAt', 'DESC']],
    attributes: [
      'id',
      'shipment_code',
      'creator_user_id',
      'title',
      'description',
      'status',
      'createdAt',
      'updatedAt',
      itemCountLiteral,
      routeCountLiteral,
    ],
    include: [
      {
        ...creatorInclude,
        required: false,
      },
      activeAssignmentInclude,
    ],
  });

  return {
    shipments,
    pagination: {
      page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
    },
    filters: {
      status: status || null,
      q: q || '',
    },
  };
};

export const getIncomingShipmentsService = async (
  userId,
  { status, q, page, limit }
) => {
  const offset = (page - 1) * limit;

  const recipientWhere = {
    recipient_user_id: userId,
  };

  if (q) {
    recipientWhere[Op.or] = [
      {
        name: {
          [Op.like]: `%${q}%`,
        },
      },
      {
        notes: {
          [Op.like]: `%${q}%`,
        },
      },
      {
        '$route.shipment.shipment_code$': {
          [Op.like]: `%${q}%`,
        },
      },
      {
        '$route.shipment.title$': {
          [Op.like]: `%${q}%`,
        },
      },
      {
        '$route.shipment.creator.fullname$': {
          [Op.like]: `%${q}%`,
        },
      },
      {
        '$items.item_name$': {
          [Op.like]: `%${q}%`,
        },
      },
    ];
  }

  const shipmentWhere = {};

  if (status) {
    shipmentWhere.status = status;
  }

  const { rows: recipients, count: totalItems } =
    await Recipient.findAndCountAll({
      where: recipientWhere,
      limit,
      offset,
      distinct: true,
      subQuery: false,
      order: [['createdAt', 'DESC']],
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
          model: Route,
          as: 'route',
          required: true,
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
              model: Shipment,
              as: 'shipment',
              required: true,
              where: shipmentWhere,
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
                  ...creatorInclude,
                  required: false,
                },
                activeAssignmentInclude,
              ],
            },
          ],
        },
        {
          model: Item,
          as: 'items',
          required: false,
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
            },
          ],
        },
      ],
    });

  return {
    incoming: recipients,
    pagination: {
      page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
    },
    filters: {
      status: status || null,
      q: q || '',
    },
  };
};

export const getShipmentByCodeService = async (shipmentCode) => {
  const shipment = await Shipment.findOne({
    where: {
      shipment_code: shipmentCode,
    },
    attributes: ['id'],
  });

  if (!shipment) {
    throw new AppError('Data resi tidak ditemukan', 404);
  }

  return getShipmentByIdService(shipment.id);
};

export const assignDriverService = async (shipmentId, payload, actorId) => {
  const transaction = await sequelize.transaction();

  try {
    const shipment = await Shipment.findByPk(shipmentId, {
      transaction,
    });

    if (!shipment) {
      throw new AppError('Data resi tidak ditemukan', 404);
    }

    if (
      [SHIPMENT_STATUS.COMPLETED, SHIPMENT_STATUS.CANCELLED].includes(
        shipment.status
      )
    ) {
      throw new AppError(
        'Pengiriman yang sudah selesai atau dibatalkan tidak dapat di-assign driver',
        400
      );
    }

    const driver = await User.findOne({
      where: {
        id: payload.driver_user_id,
        role: 'DRIVER',
        is_active: true,
      },
      attributes: ['id', 'fullname'],
      transaction,
    });

    if (!driver) {
      throw new AppError('Driver tidak ditemukan atau tidak aktif', 404);
    }

    const existingAssignment = await Assignment.findOne({
      where: {
        shipment_id: shipment.id,
        status: {
          [Op.notIn]: [
            ASSIGNMENT_STATUS.CANCELLED,
            ASSIGNMENT_STATUS.COMPLETED,
          ],
        },
      },
      transaction,
    });

    if (existingAssignment) {
      await existingAssignment.update(
        {
          driver_user_id: driver.id,
          assigned_by: actorId,
          assigned_at: new Date(),
          status: ASSIGNMENT_STATUS.ASSIGNED,
          cancellation_reason: null,
        },
        { transaction }
      );
    } else {
      await Assignment.create(
        {
          shipment_id: shipment.id,
          driver_user_id: driver.id,
          assigned_by: actorId,
          assigned_at: new Date(),
          pickup_at: null,
          completed_at: null,
          status: ASSIGNMENT_STATUS.ASSIGNED,
          cancellation_reason: null,
        },
        { transaction }
      );
    }

    await shipment.update(
      {
        status: SHIPMENT_STATUS.DRIVER_ASSIGNED,
      },
      { transaction }
    );

    await writeLog(
      shipment.id,
      actorId,
      'ASSIGNED_DRIVER',
      `Driver ${driver.fullname} ditugaskan untuk pengiriman ini.`,
      transaction
    );

    await transaction.commit();

    return getShipmentByIdService(shipment.id);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

export const cancelShipmentService = async (shipmentId, payload, actor) => {
  const transaction = await sequelize.transaction();

  try {
    const shipment = await Shipment.findByPk(shipmentId, {
      transaction,
    });

    if (!shipment) {
      throw new AppError('Data resi tidak ditemukan', 404);
    }

    const isAdmin = actor.role === 'ADMIN';
    const isCreator = shipment.creator_user_id === actor.id;

    if (!isAdmin && !isCreator) {
      throw new AppError(
        'Anda tidak memiliki akses untuk membatalkan pengiriman ini',
        403
      );
    }

    const allowedCancelStatuses = [
      SHIPMENT_STATUS.PENDING,
      SHIPMENT_STATUS.DRIVER_ASSIGNED,
    ];

    if (!allowedCancelStatuses.includes(shipment.status)) {
      throw new AppError(
        'Pengiriman hanya dapat dibatalkan saat masih PENDING atau DRIVER_ASSIGNED',
        400
      );
    }

    await shipment.update(
      {
        status: SHIPMENT_STATUS.CANCELLED,
      },
      { transaction }
    );

    await Assignment.update(
      {
        status: ASSIGNMENT_STATUS.CANCELLED,
        cancellation_reason: payload.reason || 'Pengiriman dibatalkan',
      },
      {
        where: {
          shipment_id: shipment.id,
          status: {
            [Op.notIn]: [
              ASSIGNMENT_STATUS.CANCELLED,
              ASSIGNMENT_STATUS.COMPLETED,
            ],
          },
        },
        transaction,
      }
    );

    await writeLog(
      shipment.id,
      actor.id,
      'CANCELLED',
      payload.reason || 'Pengiriman dibatalkan.',
      transaction
    );

    await transaction.commit();

    return getShipmentByIdService(shipment.id);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};
