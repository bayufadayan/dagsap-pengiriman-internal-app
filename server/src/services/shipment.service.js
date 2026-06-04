import { Op, Sequelize } from 'sequelize';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';
import { generateShipmentCode, generateItemCode } from '#utils/shipmentCodeGenerator';
import { saveUploadedImage } from '#utils/uploadImage';
import { generateAndSaveQRCode } from '#utils/qrCodeGenerator';
import { SHIPMENT_STATUS, ROUTE_STATUS } from '#constants/enums.constants';

const {
  Shipment,
  ShipmentItem,
  ShipmentRoute,
  ShipmentLog,
  ShipmentAssignment,
  User,
  OfficeLocation,
  sequelize,
} = db;

// ─── Shared include helpers ────────────────────────────────────────────────

const creatorInclude = {
  model: User,
  as: 'creator',
  attributes: ['id', 'fullname', 'email', 'phone', 'role'],
};

const activeAssignmentInclude = {
  model: ShipmentAssignment,
  as: 'assignments',
  required: false,
  where: { status: { [Op.notIn]: ['CANCELLED', 'COMPLETED'] } },
  include: [
    {
      model: User,
      as: 'driver',
      attributes: ['id', 'fullname', 'phone'],
    },
  ],
};

const routesInclude = {
  model: ShipmentRoute,
  as: 'routes',
  separate: true,
  order: [['route_order', 'ASC']],
  include: [
    {
      model: User,
      as: 'recipient',
      attributes: ['id', 'fullname', 'email', 'phone'],
    },
    {
      model: OfficeLocation,
      as: 'location',
      attributes: ['id', 'name', 'code', 'address', 'building', 'floor', 'room', 'department'],
    },
  ],
};

const itemsInclude = {
  model: ShipmentItem,
  as: 'items',
  separate: true,
  order: [['createdAt', 'ASC']],
};

const logsInclude = {
  model: ShipmentLog,
  as: 'logs',
  separate: true,
  order: [['createdAt', 'DESC']],
  include: [{ model: User, as: 'actor', attributes: ['id', 'fullname', 'role'] }],
};

// ─── Shared subquery literals ──────────────────────────────────────────────

const itemCountLiteral = [
  Sequelize.literal(
    '(SELECT COUNT(*) FROM shipment_items WHERE shipment_items.shipment_id = Shipment.id)'
  ),
  'itemCount',
];

const routeCountLiteral = [
  Sequelize.literal(
    '(SELECT COUNT(*) FROM shipment_routes WHERE shipment_routes.shipment_id = Shipment.id)'
  ),
  'routeCount',
];

// ─── Helpers ───────────────────────────────────────────────────────────────

/**
 * Cari shipment beserta routes-nya untuk keperluan operasi write.
 * Melempar AppError 404 jika tidak ditemukan.
 */
// async function findShipmentWithRoutes(shipmentId, transaction) {
//   const shipment = await Shipment.findByPk(shipmentId, {
//     include: [{ model: ShipmentRoute, as: 'routes' }],
//     transaction,
//   });

//   if (!shipment) throw new AppError('Data resi tidak ditemukan', 404);

//   return shipment;
// }

/**
 * Tulis ShipmentLog dalam satu panggilan.
 */
async function writeLog(shipmentId, actorId, action, description, transaction) {
  await ShipmentLog.create(
    { shipment_id: shipmentId, actor_user_id: actorId, action, description },
    { transaction }
  );
}

// ─── Services ──────────────────────────────────────────────────────────────

// POST /api/shipments
export const createShipmentService = async (creatorUserId, payload, files) => {
  const t = await sequelize.transaction();

  try {
    const recipientIds = payload.routes.map((r) => r.recipient_user_id);
    const locationIds = payload.routes.map((r) => r.office_location_id);

    const [recipientCount, locationCount] = await Promise.all([
      User.count({ where: { id: recipientIds }, transaction: t }),
      OfficeLocation.count({ where: { id: locationIds, is_active: true }, transaction: t }),
    ]);

    if (recipientCount !== new Set(recipientIds).size) {
      throw new AppError('Salah satu penerima tidak ditemukan', 404);
    }
    if (locationCount !== new Set(locationIds).size) {
      throw new AppError('Salah satu lokasi tujuan tidak ditemukan atau tidak aktif', 404);
    }

    const shipmentCode = await generateShipmentCode(Shipment);

    const newShipment = await Shipment.create(
      {
        shipment_code: shipmentCode,
        creator_user_id: creatorUserId,
        title: payload.title,
        description: payload.description || null,
        is_round_trip: payload.is_round_trip,
        status: SHIPMENT_STATUS.PENDING,
        current_route_order: 0,
      },
      { transaction: t }
    );

    // Items — proses serial agar urutan file match dengan urutan item
    const itemsData = [];
    for (let i = 0; i < payload.items.length; i++) {
      const item = payload.items[i];
      const itemCode = generateItemCode({ shipmentCode, itemType: item.item_type, itemIndex: i });

      const file = files?.[i] ?? null;
      const [imgItemUrl, qrCodeUrl] = await Promise.all([
        file ? saveUploadedImage(file, itemCode) : null,
        generateAndSaveQRCode(itemCode),
      ]);

      itemsData.push({
        shipment_id: newShipment.id,
        item_code: itemCode,
        item_name: item.item_name,
        item_type: item.item_type?.toUpperCase() || 'PACKAGE',
        description: item.description || null,
        img_item_url: imgItemUrl,
        img_qrcode_url: qrCodeUrl,
        status: 'PENDING',
      });
    }

    await ShipmentItem.bulkCreate(itemsData, { transaction: t });

    await ShipmentRoute.bulkCreate(
      payload.routes.map((route, index) => ({
        shipment_id: newShipment.id,
        recipient_user_id: route.recipient_user_id,
        office_location_id: route.office_location_id,
        route_order: index + 1,
        notes: route.notes || null,
        status: 'PENDING',
      })),
      { transaction: t }
    );

    await writeLog(
      newShipment.id,
      creatorUserId,
      'CREATED',
      'Resi pengiriman baru berhasil diinisialisasi.',
      t
    );

    await t.commit();

    return newShipment;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

// GET /api/shipments (admin, with pagination & filters)
export const getAllShipmentsService = async ({ status, q, page, limit }) => {
  const offset = (page - 1) * limit;

  const where = {};
  if (status) where.status = status;
  if (q) {
    where[Op.or] = [
      { shipment_code: { [Op.like]: `%${q}%` } },
      { title: { [Op.like]: `%${q}%` } },
      { '$creator.fullname$': { [Op.like]: `%${q}%` } },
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
      'is_round_trip',
      'current_route_order',
      'status',
      'createdAt',
      itemCountLiteral,
      routeCountLiteral,
    ],
    include: [{ ...creatorInclude, required: false }, activeAssignmentInclude],
  });

  return {
    shipments,
    pagination: {
      page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
    },
    filters: { status: status || null, q: q || '' },
  };
};

// GET /api/shipments/my
export const getMyShipmentsService = async (userId) => {
  return Shipment.findAll({
    where: { creator_user_id: userId },
    attributes: [
      'id',
      'shipment_code',
      'title',
      'description',
      'is_round_trip',
      'status',
      'createdAt',
      itemCountLiteral,
      routeCountLiteral,
    ],
    include: [activeAssignmentInclude],
    order: [['createdAt', 'DESC']],
  });
};

// GET /api/shipments/incoming
export const getIncomingShipmentsService = async (userId) => {
  return Shipment.findAll({
    attributes: ['id', 'shipment_code', 'title', 'status', 'createdAt', itemCountLiteral],
    include: [
      { ...creatorInclude, attributes: ['id', 'fullname', 'phone'] },
      {
        model: ShipmentRoute,
        as: 'routes',
        where: { recipient_user_id: userId },
        order: [['route_order', 'ASC']],
        include: [
          {
            model: OfficeLocation,
            as: 'location',
            attributes: ['id', 'name', 'building', 'room'],
          },
        ],
      },
    ],
    order: [['createdAt', 'DESC']],
  });
};

// GET /api/shipments/track/:code (semua login user)
export const getShipmentByCodeService = async (shipmentCode) => {
  return Shipment.findOne({
    where: { shipment_code: shipmentCode },
    include: [
      { ...creatorInclude, attributes: ['id', 'fullname', 'role'] },
      itemsInclude,
      routesInclude,
      logsInclude,
    ],
  });
};

// GET /api/shipments/:id (admin)
export const getShipmentByIdService = async (shipmentId) => {
  const shipment = await Shipment.findByPk(shipmentId, {
    include: [
      creatorInclude,
      itemsInclude,
      routesInclude,
      logsInclude,
      {
        model: ShipmentAssignment,
        as: 'assignments',
        separate: true,
        order: [['assigned_at', 'DESC']],
        include: [
          { model: User, as: 'driver', attributes: ['id', 'fullname', 'phone', 'role'] },
          { model: User, as: 'assignedBy', attributes: ['id', 'fullname', 'role'] },
        ],
      },
    ],
  });

  if (!shipment) throw new AppError('Data resi tidak ditemukan', 404);

  return shipment;
};

// PATCH /api/shipments/:id/assign-driver (admin)
export const assignDriverService = async (shipmentId, assignerId, { driver_user_id }) => {
  const t = await sequelize.transaction();

  try {
    const [shipment, driver] = await Promise.all([
      Shipment.findByPk(shipmentId, { transaction: t }),
      User.findOne({ where: { id: driver_user_id, role: 'DRIVER' }, transaction: t }),
    ]);

    if (!shipment) throw new AppError('Data resi tidak ditemukan', 404);
    if (!driver) throw new AppError('Driver tidak ditemukan atau role tidak valid', 404);

    // Hanya PENDING yang bisa di-assign
    if (shipment.status !== SHIPMENT_STATUS.PENDING) {
      throw new AppError(
        `Pengiriman berstatus "${shipment.status}" tidak dapat di-assign driver`,
        400
      );
    }

    // Cek driver tidak sedang aktif di pengiriman lain
    const activeAssignment = await ShipmentAssignment.findOne({
      where: {
        driver_user_id,
        status: { [Op.notIn]: ['COMPLETED', 'CANCELLED', 'FAILED'] },
      },
      include: [
        {
          model: Shipment,
          as: 'shipment',
          required: true,
          where: { status: { [Op.in]: ['DRIVER_ASSIGNED', 'IN_TRANSIT', 'PARTIAL_DELIVERED'] } },
        },
      ],
      transaction: t,
    });

    if (activeAssignment) {
      throw new AppError('Driver sedang dalam pengiriman aktif lainnya', 409);
    }

    await ShipmentAssignment.create(
      {
        shipment_id: shipmentId,
        driver_user_id,
        assigned_by: assignerId,
        assigned_at: new Date(),
        status: 'ASSIGNED',
      },
      { transaction: t }
    );

    shipment.status = SHIPMENT_STATUS.DRIVER_ASSIGNED;
    await shipment.save({ transaction: t });

    await writeLog(
      shipmentId,
      assignerId,
      'DRIVER_ASSIGNED',
      `Driver ${driver.fullname} ditugaskan untuk pengiriman ini.`,
      t
    );

    await t.commit();

    return shipment;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

// PATCH /api/shipments/:id/cancel — User, Admin
export const cancelShipmentService = async (shipmentId, actor, { reason }) => {
  const t = await sequelize.transaction();

  try {
    const shipment = await Shipment.findByPk(shipmentId, { transaction: t });
    if (!shipment) throw new AppError('Data resi tidak ditemukan', 404);

    // User biasa hanya bisa cancel miliknya sendiri
    if (actor.role === 'USER' && shipment.creator_user_id !== actor.id) {
      throw new AppError('Anda tidak memiliki akses untuk membatalkan pengiriman ini', 403);
    }

    // Status yang tidak bisa dibatalkan
    const uncancellableStatuses = [
      SHIPMENT_STATUS.COMPLETED,
      SHIPMENT_STATUS.CANCELLED,
      SHIPMENT_STATUS.FAILED,
    ];
    if (uncancellableStatuses.includes(shipment.status)) {
      throw new AppError(`Pengiriman berstatus "${shipment.status}" tidak dapat dibatalkan`, 400);
    }

    // Jika sudah ada driver, cancel juga assignment-nya
    await ShipmentAssignment.update(
      {
        status: 'CANCELLED',
        cancellation_reason: reason || 'Dibatalkan oleh pengguna',
      },
      {
        where: {
          shipment_id: shipmentId,
          status: { [Op.notIn]: ['COMPLETED', 'CANCELLED', 'FAILED'] },
        },
        transaction: t,
      }
    );

    shipment.status = SHIPMENT_STATUS.CANCELLED;
    await shipment.save({ transaction: t });

    await writeLog(shipmentId, actor.id, 'CANCELLED', reason || 'Pengiriman dibatalkan.', t);

    await t.commit();

    return shipment;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

// PATCH /api/shipments/incoming/:routeId/confirm-receive — User, Admin
export const confirmReceiveService = async (routeId, receiverId, { notes }) => {
  const t = await sequelize.transaction();

  try {
    // Cari route beserta shipment-nya
    const route = await ShipmentRoute.findByPk(routeId, {
      include: [
        {
          model: Shipment,
          as: 'shipment',
          include: [{ model: ShipmentRoute, as: 'routes' }],
        },
      ],
      transaction: t,
    });

    if (!route) throw new AppError('Data rute pengiriman tidak ditemukan', 404);

    // Pastikan user adalah penerima yang sah
    if (route.recipient_user_id !== receiverId) {
      throw new AppError('Anda bukan penerima yang ditunjuk untuk rute ini', 403);
    }

    if (route.status === 'RECEIVED') {
      throw new AppError('Barang pada rute ini sudah pernah dikonfirmasi diterima', 400);
    }

    if (route.status !== ROUTE_STATUS.DELIVERED) {
      throw new AppError('Barang belum dikonfirmasi sampai oleh driver', 400);
    }

    const shipment = route.shipment;

    // Shipment harus dalam status yang sesuai untuk bisa diterima
    const receivableStatuses = [
      SHIPMENT_STATUS.IN_TRANSIT,
      SHIPMENT_STATUS.PARTIAL_DELIVERED,
      SHIPMENT_STATUS.DRIVER_ASSIGNED,
    ];
    if (!receivableStatuses.includes(shipment.status)) {
      throw new AppError(
        `Pengiriman berstatus "${shipment.status}" belum bisa dikonfirmasi penerimaan`,
        400
      );
    }

    // Pastikan rute ini memang giliran berikutnya (tidak boleh skip)
    const expectedOrder = shipment.current_route_order + 1;
    if (route.route_order !== expectedOrder) {
      throw new AppError(
        `Belum bisa menerima — rute aktif saat ini adalah rute ke-${expectedOrder}`,
        400
      );
    }

    route.status = 'RECEIVED';
    route.receive_at = new Date();
    if (notes) route.notes = notes;
    await route.save({ transaction: t });

    // Cek apakah semua rute sudah diterima
    const allReceived = shipment.routes.every((r) => r.id === route.id || r.status === 'RECEIVED');

    shipment.current_route_order = route.route_order;
    shipment.status = allReceived ? SHIPMENT_STATUS.COMPLETED : SHIPMENT_STATUS.PARTIAL_DELIVERED;
    await shipment.save({ transaction: t });

    // Jika selesai semua, tandai assignment sebagai COMPLETED
    if (allReceived) {
      await ShipmentAssignment.update(
        { status: 'COMPLETED', completed_at: new Date() },
        {
          where: {
            shipment_id: shipment.id,
            status: { [Op.notIn]: ['COMPLETED', 'CANCELLED', 'FAILED'] },
          },
          transaction: t,
        }
      );

      // Update semua item jadi DELIVERED
      await ShipmentItem.update(
        { status: 'DELIVERED' },
        { where: { shipment_id: shipment.id }, transaction: t }
      );
    }

    await writeLog(
      shipment.id,
      receiverId,
      allReceived ? 'COMPLETED' : 'PARTIAL_RECEIVED',
      notes || `Barang diterima pada rute ke-${route.route_order}.`,
      t
    );

    await t.commit();

    return {
      shipment_id: shipment.id,
      shipment_code: shipment.shipment_code,
      shipment_status: shipment.status,
      route_id: route.id,
      route_order: route.route_order,
      receive_at: route.receive_at,
      is_completed: allReceived,
    };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};
