import { Op, Sequelize } from 'sequelize';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';
import { generateShipmentCode, generateItemCode } from '#utils/shipmentCodeGenerator';
import { saveUploadedImage } from '#utils/uploadImage';
import { generateAndSaveQRCode } from '#utils/qrCodeGenerator';
import { SHIPMENT_STATUS } from '#constants/enums.constants';

const { Shipment, Item, Route, ShipmentLog, Assignment, User, OfficeLocation, sequelize } = db;

// ─── Shared include helpers ────────────────────────────────────────────────
const creatorInclude = {
  model: User,
  as: 'creator',
  attributes: ['id', 'fullname', 'email', 'phone', 'role'],
};

const activeAssignmentInclude = {
  model: Assignment,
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

// ─── Shared subquery literals ──────────────────────────────────────────────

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

// ─── Helpers ───────────────────────────────────────────────────────────────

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

    await Item.bulkCreate(itemsData, { transaction: t });

    await Route.bulkCreate(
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

// GET /api/shipments/:id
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
    ],
    include: [
      creatorInclude,
      activeAssignmentInclude,
      { model: Item, as: 'items' },
      { model: Route, as: 'routes' },
    ],
  });

  if (!shipment) throw new AppError('Data resi tidak ditemukan', 404);

  return shipment;
};

// PATCH /api/shipments/:id
export const updateShipmentService = async (shipmentId, payload, actorId) => {
  const shipment = await Shipment.findByPk(shipmentId);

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

  await shipment.update(updateData);

  await writeLog(
    shipment.id,
    actorId,
    'UPDATED',
    'Data resi diperbarui.',
    null
  );

  return shipment;
};

// DELETE /api/shipments/:id
export const deleteShipmentService = async (shipmentId, actorId) => {
  const shipment = await Shipment.findByPk(shipmentId);
  if (!shipment) throw new AppError('Data resi tidak ditemukan', 404);

  if (shipment.status !== SHIPMENT_STATUS.PENDING) {
    throw new AppError('Hanya resi berstatus PENDING yang dapat dihapus', 400);
  }

  await writeLog(
    shipment.id,
    actorId,
    'DELETED',
    'Resi pengiriman dihapus.',
    null
  );

  await shipment.destroy();
};