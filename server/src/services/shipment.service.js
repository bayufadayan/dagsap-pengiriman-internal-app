import db from '#database/models/index';
import { AppError } from '#errors/app.error';
import { generateShipmentCode, generateItemCode } from '#utils/shipmentCodeGenerator';
import { saveUploadedImage } from '#utils/uploadImage';
import { generateAndSaveQRCode } from '#utils/qrCodeGenerator';
import { Sequelize } from 'sequelize';
import { Op } from 'sequelize';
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

export const createShipmentService = async (creatorUserId, payload, files) => {
  const t = await sequelize.transaction();

  try {
    const recipientIds = payload.routes.map((route) => route.recipient_user_id);
    const officeLocationIds = payload.routes.map((route) => route.office_location_id);

    const existingRecipientsCount = await User.count({
      where: { id: recipientIds },
      transaction: t,
    });

    if (existingRecipientsCount !== new Set(recipientIds).size) {
      throw new AppError('Salah satu penerima tidak ditemukan', 404);
    }

    const existingLocationsCount = await OfficeLocation.count({
      where: { id: officeLocationIds, is_active: true },
      transaction: t,
    });

    if (existingLocationsCount !== new Set(officeLocationIds).size) {
      throw new AppError('Salah satu lokasi tujuan tidak ditemukan atau tidak aktif', 404);
    }

    // 1. Generate Shipment Code
    const shipmentCode = await generateShipmentCode(Shipment);

    // 2. Insert Shipment
    const newShipment = await Shipment.create(
      {
        shipment_code: shipmentCode,
        creator_user_id: creatorUserId,
        title: payload.title,
        description: payload.description || null,
        is_round_trip: payload.is_round_trip,
        status: 'PENDING',
        current_route_order: 0,
      },
      { transaction: t }
    );

    // 3. Olah Items: Generate Code, Save File Image, Save QR Code
    const itemsData = [];
    for (let i = 0; i < payload.items.length; i++) {
      const item = payload.items[i];

      const itemCode = generateItemCode({
        shipmentCode: shipmentCode,
        itemType: item.item_type,
        itemIndex: i,
      });

      // Sinkronisasi index file dengan index item
      const file = files && files[i] ? files[i] : null;
      let imgItemUrl = null;

      if (file) {
        imgItemUrl = await saveUploadedImage(file, itemCode);
      }

      // Generate QR Code
      const qrCodeUrl = await generateAndSaveQRCode(itemCode);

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

    const routesData = payload.routes.map((route, index) => ({
      shipment_id: newShipment.id,
      recipient_user_id: route.recipient_user_id,
      office_location_id: route.office_location_id,
      route_order: index + 1,
      notes: route.notes || null,
      status: 'PENDING',
    }));

    await ShipmentRoute.bulkCreate(routesData, { transaction: t });

    await ShipmentLog.create(
      {
        shipment_id: newShipment.id,
        actor_user_id: creatorUserId,
        action: 'CREATED',
        description: 'Resi pengiriman baru berhasil diinisialisasi.',
      },
      { transaction: t }
    );

    await t.commit();

    return newShipment;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

export const getAllShipmentsService = async () => {
  const shipments = await Shipment.findAll({
    order: [['createdAt', 'DESC']],
    include: [
      {
        model: User,
        as: 'creator',
        attributes: ['id', 'fullname', 'role'],
      },
    ],
  });

  return shipments;
};

export const getShipmentByCodeService = async (shipmentCode) => {
  const shipment = await Shipment.findOne({
    where: { shipment_code: shipmentCode },
    include: [
      {
        model: User,
        as: 'creator',
        attributes: ['id', 'fullname', 'role'],
      },
      {
        model: ShipmentItem,
        as: 'items',
      },
      {
        model: ShipmentRoute,
        as: 'routes',
        include: [
          {
            model: User,
            as: 'recipient',
            attributes: ['id', 'fullname', 'email', 'phone'],
          },
          {
            model: OfficeLocation,
            as: 'location',
            attributes: [
              'id',
              'name',
              'code',
              'address',
              'building',
              'floor',
              'room',
              'department',
            ],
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
            attributes: ['id', 'fullname'],
          },
        ],
      },
    ],
    order: [
      [[{ model: ShipmentRoute, as: 'routes' }, 'route_order', 'ASC']],
      [[{ model: ShipmentLog, as: 'logs' }, 'createdAt', 'DESC']],
    ],
  });

  return shipment;
};

export const getMyShipmentsService = async (userId) => {
  const shipments = await Shipment.findAll({
    where: {
      creator_user_id: userId,
    },
    attributes: [
      'id',
      'shipment_code',
      'title',
      'description',
      'is_round_trip',
      'status',
      'createdAt',
      // Hitung total item
      [
        Sequelize.literal(`(
          SELECT COUNT(*)
          FROM shipment_items
          WHERE shipment_items.shipment_id = Shipment.id
        )`),
        'itemCount',
      ],
      // Hitung total tujuan rute
      [
        Sequelize.literal(`(
          SELECT COUNT(*)
          FROM shipment_routes
          WHERE shipment_routes.shipment_id = Shipment.id
        )`),
        'routeCount',
      ],
    ],
    include: [
      {
        model: ShipmentAssignment,
        as: 'assignments',
        required: false, // Boleh kosong (belum ada driver)
        where: {
          // Kalau ada history ganti driver, ambil yang aktif aja
          status: {
            [Op.notIn]: ['CANCELLED', 'COMPLETED'],
          },
        },
        include: [
          {
            model: User,
            as: 'driver',
            attributes: ['id', 'fullname', 'phone'],
          },
        ],
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  return shipments;
};

export const getIncomingShipmentsService = async (userId) => {
  const shipments = await Shipment.findAll({
    include: [
      {
        model: User,
        as: 'creator',
        attributes: ['id', 'fullname', 'phone'],
      },
      {
        model: ShipmentRoute,
        as: 'routes',
        // Filter: Hanya ambil shipment yang salah satu rutenya ditujukan ke user ini
        where: { recipient_user_id: userId },
        include: [
          { model: OfficeLocation, as: 'location', attributes: ['name', 'building', 'room'] },
        ],
      },
    ],
    order: [['createdAt', 'DESC']],
  });
  return shipments;
};

export const getDriverTasksService = async (driverId) => {
  const tasks = await Shipment.findAll({
    include: [
      {
        model: ShipmentAssignment,
        as: 'assignments',
        where: { driver_user_id: driverId },
        required: true, // INNER JOIN: Wajib ada assignment untuk driver ini
      },
      {
        model: User,
        as: 'creator',
        attributes: ['fullname', 'phone'],
      },
      {
        model: ShipmentRoute,
        as: 'routes',
        include: [{ model: OfficeLocation, as: 'location', attributes: ['name'] }],
      },
    ],
    order: [['createdAt', 'DESC']],
  });
  return tasks;
};

export const assignDriverService = async (shipmentId, assignerId, payload) => {
  const t = await sequelize.transaction();

  try {
    const shipment = await Shipment.findByPk(shipmentId, { transaction: t });
    if (!shipment) throw new AppError('Data resi tidak ditemukan', 404);

    const driver = await User.findOne({
      where: { id: payload.driver_user_id, role: 'DRIVER' },
      transaction: t,
    });
    if (!driver) throw new AppError('Driver tidak ditemukan atau role tidak valid', 404);

    await ShipmentAssignment.create(
      {
        shipment_id: shipmentId,
        driver_user_id: driver.id,
        assigned_by: assignerId,
        assigned_at: new Date(),
        status: 'ASSIGNED',
      },
      { transaction: t }
    );

    // Update Status Shipment
    shipment.status = 'DRIVER_ASSIGNED';
    await shipment.save({ transaction: t });

    // Catat Log
    await ShipmentLog.create(
      {
        shipment_id: shipmentId,
        actor_user_id: assignerId,
        action: 'DRIVER_ASSIGNED',
        description: `Driver ${driver.fullname} ditugaskan untuk pengiriman ini.`,
      },
      { transaction: t }
    );

    await t.commit();
    return shipment;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

export const updateShipmentStatusService = async (shipmentId, actorId, payload) => {
  const t = await sequelize.transaction();

  try {
    const shipment = await Shipment.findByPk(shipmentId, { transaction: t });
    if (!shipment) throw new AppError('Data resi tidak ditemukan', 404);

    shipment.status = payload.status;
    await shipment.save({ transaction: t });

    await ShipmentLog.create(
      {
        shipment_id: shipmentId,
        actor_user_id: actorId,
        action: `STATUS_UPDATED: ${payload.status}`,
        description: payload.notes || `Status diubah menjadi ${payload.status}`,
      },
      { transaction: t }
    );

    await t.commit();
    return shipment;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

export const receiveShipmentService = async (shipmentId, receiverId, payload) => {
  const t = await sequelize.transaction();

  try {
    const shipment = await Shipment.findByPk(shipmentId, {
      include: [{ model: ShipmentRoute, as: 'routes' }],
      transaction: t,
    });

    if (!shipment) throw new AppError('Data resi tidak ditemukan', 404);

    // Cari rute spesifik untuk penerima ini yang statusnya belum selesai
    const currentRoute = shipment.routes.find(
      (r) => r.recipient_user_id === receiverId && r.status !== 'RECEIVED'
    );

    if (!currentRoute) {
      throw new AppError(
        'Anda bukan penerima yang sah untuk tahap ini, atau barang sudah Anda terima.',
        403
      );
    }

    // Update rute jadi RECEIVED
    currentRoute.status = 'RECEIVED';
    currentRoute.receive_at = new Date();
    await currentRoute.save({ transaction: t });

    // Cek apakah semua rute sudah komplit
    const allReceived = shipment.routes.every(
      (r) => r.status === 'RECEIVED' || r.id === currentRoute.id
    );

    // Update status Shipment utama
    shipment.status = allReceived ? 'COMPLETED' : 'PARTIAL_DELIVERED';
    shipment.current_route_order = currentRoute.route_order;
    await shipment.save({ transaction: t });

    // Catat ke Log
    await ShipmentLog.create(
      {
        shipment_id: shipmentId,
        actor_user_id: receiverId,
        action: 'RECEIVED',
        description:
          payload.notes || `Barang diterima oleh pengguna pada rute ke-${currentRoute.route_order}`,
      },
      { transaction: t }
    );

    await t.commit();
    return shipment;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};
