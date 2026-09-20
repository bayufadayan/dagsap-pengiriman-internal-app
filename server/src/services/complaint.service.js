import { Op } from 'sequelize';

import {
  COMPLAINT_STATUS,
  NOTIFICATION_LOG_TYPE,
  ROLE,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT_TYPE,
} from '#constants/enums.constants';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';

const cleanPayload = (payload = {}) => {
  return Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined)
  );
};

const buildSearchWhere = (q = '', fields = []) => {
  const keyword = typeof q === 'string' ? q.trim() : '';

  if (!keyword) return {};

  return {
    [Op.or]: fields.map((field) => ({
      [field]: { [Op.like]: `%${keyword}%` },
    })),
  };
};

const safeDestroy = async (record, message) => {
  try {
    await record.destroy();
    return true;
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      throw new AppError(message, 409);
    }
    throw error;
  }
};

const {
  sequelize,
  Complaint,
  Shipment,
  User,
  Location,
  Box,
  DriverTrip,
  ShipmentTracking,
  NotificationLog,
} = db;

const userSafeAttributes = ['id', 'employee_id', 'name', 'email', 'role', 'phone', 'position'];
const locationAttributes = ['id', 'name', 'code', 'type', 'address', 'phone', 'is_active'];

const complaintProcessStatuses = [COMPLAINT_STATUS.OPEN, COMPLAINT_STATUS.IN_REVIEW];
const complaintFinalStatuses = [
  COMPLAINT_STATUS.RESOLVED,
  COMPLAINT_STATUS.CLOSED,
  COMPLAINT_STATUS.REJECTED,
];

const buildComplaintWhere = ({ q, shipment_id, reported_by_id, assigned_to_id, status } = {}) => {
  const where = {
    ...buildSearchWhere(q, ['description', 'resolution_note']),
  };

  if (shipment_id) where.shipment_id = shipment_id;
  if (reported_by_id) where.reported_by_id = reported_by_id;
  if (assigned_to_id) where.assigned_to_id = assigned_to_id;
  if (status) where.status = status;

  return where;
};

const shipmentDetailInclude = [
  { model: User, as: 'sender', attributes: userSafeAttributes, required: false },
  { model: User, as: 'recipient', attributes: userSafeAttributes, required: false },
  { model: Location, as: 'originLocation', attributes: locationAttributes, required: false },
  { model: Location, as: 'destinationLocation', attributes: locationAttributes, required: false },
  { model: Location, as: 'currentLocation', attributes: locationAttributes, required: false },
  { model: Box, as: 'currentBox', attributes: ['id', 'code', 'status', 'location_id'], required: false },
  {
    model: DriverTrip,
    as: 'currentDriverTrip',
    attributes: ['id', 'code', 'status', 'driver_id', 'from_location_id', 'to_location_id'],
    required: false,
  },
];

const complaintInclude = [
  {
    model: Shipment,
    as: 'shipment',
    attributes: ['id', 'code', 'sender_name', 'recipient_name', 'status'],
  },
  { model: User, as: 'reportedBy', attributes: userSafeAttributes },
  { model: User, as: 'assignedTo', attributes: userSafeAttributes, required: false },
];

const complaintDetailInclude = [
  {
    model: Shipment,
    as: 'shipment',
    include: shipmentDetailInclude,
  },
  { model: User, as: 'reportedBy', attributes: userSafeAttributes },
  { model: User, as: 'assignedTo', attributes: userSafeAttributes, required: false },
  {
    model: NotificationLog,
    as: 'notifications',
    required: false,
    include: [
      { model: User, as: 'sender', attributes: userSafeAttributes, required: false },
      { model: User, as: 'receiver', attributes: userSafeAttributes, required: false },
    ],
  },
];

const getComplaintOrFail = async (id, options = {}) => {
  const complaint = await Complaint.findByPk(id, options);

  if (!complaint) {
    throw new AppError('Komplain tidak ditemukan', 404);
  }

  return complaint;
};

const getActorOrFail = async (authUser, transaction) => {
  const actorId = authUser?.id;

  if (!actorId) {
    throw new AppError('User login tidak valid', 401);
  }

  const actor = await User.findByPk(actorId, {
    attributes: userSafeAttributes,
    transaction,
  });

  if (!actor) {
    throw new AppError('User login tidak ditemukan', 401);
  }

  return actor;
};

const isSuperAdmin = (user) => user?.role === ROLE.SUPER_ADMIN;
const isPic = (user) => user?.role === ROLE.PIC;

const assertComplaintProcessable = (complaint, actionName) => {
  if (!complaintProcessStatuses.includes(complaint.status)) {
    throw new AppError(`Komplain dengan status ${complaint.status} tidak bisa ${actionName}`, 409);
  }
};

const createComplaintTracking = async ({
  complaint,
  shipment,
  actor,
  action,
  notes,
  metadata = {},
  transaction,
}) => {
  return ShipmentTracking.create(
    {
      shipment_id: complaint.shipment_id,
      box_id: shipment?.current_box_id || null,
      driver_trip_id: shipment?.current_driver_trip_id || null,
      location_id: shipment?.current_location_id || null,
      from_location_id: null,
      to_location_id: shipment?.destination_location_id || null,
      actor_id: actor.id,
      event_type: SHIPMENT_TRACKING_EVENT_TYPE.STATUS_CHANGED,
      shipment_status: shipment?.status || null,
      notes,
      metadata: {
        action,
        complaint_id: complaint.id,
        complaint_status: complaint.status,
        ...metadata,
      },
    },
    { transaction }
  );
};

const createComplaintNotification = async ({
  receiverId,
  senderId,
  complaint,
  shipment,
  title,
  message,
  payload = {},
  transaction,
}) => {
  if (!receiverId) return null;

  return NotificationLog.create(
    {
      receiver_id: receiverId,
      sender_id: senderId,
      shipment_id: complaint.shipment_id,
      complaint_id: complaint.id,
      type: NOTIFICATION_LOG_TYPE.COMPLAINT,
      title,
      message,
      payload: {
        complaint_id: complaint.id,
        shipment_id: complaint.shipment_id,
        shipment_code: shipment?.code || null,
        complaint_status: complaint.status,
        ...payload,
      },
    },
    { transaction }
  );
};

export const searchComplaintsService = async (query) => {
  return Complaint.findAll({
    where: buildComplaintWhere(query),
    include: complaintInclude,
    order: [['created_at', 'DESC']],
    limit: 10,
  });
};

export const getAllComplaintsService = async (query) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await Complaint.findAndCountAll({
    where: buildComplaintWhere(query),
    include: complaintInclude,
    distinct: true,
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });

  return {
    rows,
    pagination: {
      page,
      limit,
      totalData: count,
      totalPage: Math.ceil(count / limit),
    },
  };
};

export const getComplaintByIdService = async (id) => {
  return getComplaintOrFail(id, {
    include: complaintInclude,
  });
};

export const getComplaintDetailService = async (id) => {
  const complaint = await getComplaintOrFail(id, {
    include: complaintDetailInclude,
    order: [[{ model: NotificationLog, as: 'notifications' }, 'created_at', 'DESC']],
  });

  const history = await ShipmentTracking.findAll({
    where: {
      shipment_id: complaint.shipment_id,
    },
    include: [
      { model: Location, as: 'location', attributes: locationAttributes, required: false },
      { model: Location, as: 'fromLocation', attributes: locationAttributes, required: false },
      { model: Location, as: 'toLocation', attributes: locationAttributes, required: false },
      { model: Box, as: 'box', attributes: ['id', 'code', 'status'], required: false },
      {
        model: DriverTrip,
        as: 'driverTrip',
        attributes: ['id', 'code', 'status', 'driver_id'],
        required: false,
      },
      { model: User, as: 'actor', attributes: userSafeAttributes, required: false },
    ],
    order: [['created_at', 'ASC']],
  });

  const complaintJson = complaint.toJSON();
  const shipment = complaintJson.shipment || null;
  delete complaintJson.shipment;

  return {
    complaint: complaintJson,
    shipment,
    history,
  };
};

export const assignComplaintService = async (id, payload, authUser) => {
  const result = await sequelize.transaction(async (transaction) => {
    const actor = await getActorOrFail(authUser, transaction);

    if (!isSuperAdmin(actor) && !isPic(actor)) {
      throw new AppError('Anda tidak memiliki akses untuk assign complaint', 403);
    }

    const complaint = await getComplaintOrFail(id, {
      include: [{ model: Shipment, as: 'shipment' }],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (complaintFinalStatuses.includes(complaint.status)) {
      throw new AppError('Komplain yang sudah final tidak bisa ditugaskan ulang', 409);
    }

    assertComplaintProcessable(complaint, 'di-assign');

    const assignedTo = await User.findByPk(payload.assigned_to_id, {
      attributes: userSafeAttributes.concat(['is_active']),
      transaction,
    });

    if (!assignedTo) {
      throw new AppError('User yang ditugaskan tidak ditemukan', 404);
    }

    if (!assignedTo.is_active) {
      throw new AppError('User yang ditugaskan sedang tidak aktif', 400);
    }

    const allowedAssignedRoles = [ROLE.SUPER_ADMIN, ROLE.PIC, ROLE.USER];
    if (!allowedAssignedRoles.includes(assignedTo.role)) {
      throw new AppError('Role user yang ditugaskan tidak valid untuk menangani complaint', 400);
    }

    const previousAssignedToId = complaint.assigned_to_id;

    await complaint.update(
      {
        assigned_to_id: assignedTo.id,
        status: COMPLAINT_STATUS.IN_REVIEW,
      },
      { transaction }
    );

    await createComplaintTracking({
      complaint,
      shipment: complaint.shipment,
      actor,
      action: 'complaint_assigned',
      notes: payload.notes || 'Complaint ditugaskan',
      metadata: {
        previous_assigned_to_id: previousAssignedToId,
        assigned_to_id: assignedTo.id,
        assigned_to_name: assignedTo.name,
        assigned_by_id: actor.id,
        assigned_by_name: actor.name,
      },
      transaction,
    });

    await createComplaintNotification({
      receiverId: assignedTo.id,
      senderId: actor.id,
      complaint,
      shipment: complaint.shipment,
      title: 'Complaint ditugaskan',
      message: `Anda ditugaskan menangani complaint ${complaint.shipment?.code || ''}`.trim(),
      payload: {
        action: 'complaint_assigned',
        assigned_by_id: actor.id,
      },
      transaction,
    });

    return complaint.id;
  });

  return getComplaintDetailService(result);
};

export const resolveComplaintService = async (id, payload, authUser) => {
  const result = await sequelize.transaction(async (transaction) => {
    const actor = await getActorOrFail(authUser, transaction);

    const complaint = await getComplaintOrFail(id, {
      include: [{ model: Shipment, as: 'shipment' }],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    assertComplaintProcessable(complaint, 'di-resolve');

    const canResolve =
      isSuperAdmin(actor) ||
      isPic(actor) ||
      complaint.assigned_to_id === actor.id;

    if (!canResolve) {
      throw new AppError('Anda tidak memiliki akses untuk resolve complaint ini', 403);
    }

    await complaint.update(
      {
        status: COMPLAINT_STATUS.RESOLVED,
        resolution_note: payload.resolution_note,
        resolved_at: new Date(),
      },
      { transaction }
    );

    await createComplaintTracking({
      complaint,
      shipment: complaint.shipment,
      actor,
      action: 'complaint_resolved',
      notes: payload.resolution_note,
      metadata: {
        resolved_by_id: actor.id,
        resolved_by_name: actor.name,
      },
      transaction,
    });

    await createComplaintNotification({
      receiverId: complaint.reported_by_id,
      senderId: actor.id,
      complaint,
      shipment: complaint.shipment,
      title: 'Complaint sudah ditangani',
      message: payload.resolution_note,
      payload: {
        action: 'complaint_resolved',
        resolved_by_id: actor.id,
      },
      transaction,
    });

    return complaint.id;
  });

  return getComplaintDetailService(result);
};

export const closeComplaintService = async (id, payload, authUser) => {
  const result = await sequelize.transaction(async (transaction) => {
    const actor = await getActorOrFail(authUser, transaction);

    const complaint = await getComplaintOrFail(id, {
      include: [{ model: Shipment, as: 'shipment' }],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (complaint.status !== COMPLAINT_STATUS.RESOLVED) {
      throw new AppError('Komplain hanya bisa ditutup setelah status resolved', 409);
    }

    const canClose =
      isSuperAdmin(actor) ||
      isPic(actor) ||
      complaint.reported_by_id === actor.id ||
      complaint.assigned_to_id === actor.id;

    if (!canClose) {
      throw new AppError('Anda tidak memiliki akses untuk menutup complaint ini', 403);
    }

    const shipment = await Shipment.findByPk(complaint.shipment_id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!shipment) {
      throw new AppError('Shipment terkait komplain tidak ditemukan', 404);
    }

    const now = new Date();
    let shipmentCompleted = false;

    if (payload.complete_shipment) {
      if (shipment.status === SHIPMENT_STATUS.COMPLETED) {
        throw new AppError('Shipment sudah completed', 409);
      }

      if (shipment.status === SHIPMENT_STATUS.CANCELLED) {
        throw new AppError('Shipment yang sudah cancelled tidak bisa diselesaikan', 409);
      }

      if (shipment.current_location_id !== shipment.destination_location_id) {
        throw new AppError('Shipment belum berada di lokasi tujuan', 409);
      }

      if (shipment.current_box_id) {
        throw new AppError('Shipment masih berada di dalam box', 409);
      }

      if (shipment.current_driver_trip_id) {
        throw new AppError('Shipment masih berada dalam trip driver', 409);
      }

      await shipment.update(
        {
          status: SHIPMENT_STATUS.COMPLETED,
          confirmed_at: shipment.confirmed_at || now,
          completed_at: shipment.completed_at || now,
        },
        { transaction }
      );

      shipmentCompleted = true;
    }

    await complaint.update(
      {
        status: COMPLAINT_STATUS.CLOSED,
        closed_at: now,
      },
      { transaction }
    );

    await createComplaintTracking({
      complaint,
      shipment,
      actor,
      action: 'complaint_closed',
      notes: payload.notes || 'Complaint ditutup',
      metadata: {
        closed_by_id: actor.id,
        closed_by_name: actor.name,
        complete_shipment: Boolean(payload.complete_shipment),
        shipment_completed: shipmentCompleted,
      },
      transaction,
    });

    const notificationReceivers = new Set([
      complaint.reported_by_id,
      complaint.assigned_to_id,
    ].filter(Boolean));

    for (const receiverId of notificationReceivers) {
      if (receiverId === actor.id) continue;

      await createComplaintNotification({
        receiverId,
        senderId: actor.id,
        complaint,
        shipment,
        title: 'Complaint ditutup',
        message: payload.notes || 'Complaint sudah ditutup',
        payload: {
          action: 'complaint_closed',
          closed_by_id: actor.id,
          complete_shipment: Boolean(payload.complete_shipment),
        },
        transaction,
      });
    }

    return complaint.id;
  });

  return getComplaintDetailService(result);
};

export const updateComplaintByIdService = async (id, payload) => {
  const complaint = await Complaint.findByPk(id);

  if (!complaint) {
    throw new AppError('Komplain tidak ditemukan', 404);
  }

  await complaint.update(cleanPayload(payload));

  return getComplaintByIdService(id);
};

export const deleteComplaintByIdService = async (id) => {
  const complaint = await Complaint.findByPk(id);

  if (!complaint) {
    throw new AppError('Komplain tidak ditemukan', 404);
  }

  return safeDestroy(complaint, 'Komplain tidak dapat dihapus karena masih digunakan oleh data lain');
};
