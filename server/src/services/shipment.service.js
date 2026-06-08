import { Op, Sequelize } from 'sequelize';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';
// import { generateShipmentCode, generateItemCode } from '#utils/shipmentCodeGenerator';
// import { generateAndSaveQRCode } from '#utils/qrCodeGenerator';
import { SHIPMENT_STATUS } from '#constants/enums.constants';

const { Shipment, Item, Route, ShipmentLog, Assignment, User } = db;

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
// export const createShipmentService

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