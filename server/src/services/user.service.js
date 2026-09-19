import { Op } from 'sequelize';

import {
  DRIVER_TRIP_STATUS,
  PICKUP_CANCELLATION_STATUS,
  ROLE,
} from '#constants/enums.constants';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';

const { User, UserRole, Location, DriverTrip, sequelize } = db;

const ACTIVE_DRIVER_TRIP_STATUSES = [
  DRIVER_TRIP_STATUS.PREPARING,
  DRIVER_TRIP_STATUS.DEPARTED,
  DRIVER_TRIP_STATUS.ARRIVED,
];

const USER_SAFE_ATTRIBUTES = {
  exclude: ['password', 'reset_password_token', 'reset_password_expires'],
};

const USER_LIST_INCLUDE = [
  {
    model: Location,
    as: 'defaultLocation',
    attributes: ['id', 'name', 'code', 'address', 'pickup_assignment_mode'],
    required: false,
  },
  {
    model: UserRole,
    as: 'userRoles',
    attributes: ['id', 'role', 'created_at'],
    required: false,
  },
];

const buildUserSearchWhere = (q = '') => {
  const keyword = q.trim();

  if (!keyword) return {};

  return {
    [Op.or]: [
      { name: { [Op.like]: `%${keyword}%` } },
      { email: { [Op.like]: `%${keyword}%` } },
      { employee_id: { [Op.like]: `%${keyword}%` } },
    ],
  };
};

const serializeUser = (model) => {
  const plainUser =
    typeof model?.toJSON === 'function' ? model.toJSON() : model;
  if (!plainUser) return null;

  const userRoles = Array.isArray(plainUser.userRoles)
    ? plainUser.userRoles
    : [];
  const roles = [
    ...new Set(
      [plainUser.role, ...userRoles.map((item) => item.role)].filter(Boolean)
    ),
  ];

  return {
    ...plainUser,
    roles,
    userRoles,
  };
};

const resolveDriverLocationId = async (actor, requestedLocationId) => {
  if (actor.role === ROLE.SUPER_ADMIN) {
    return requestedLocationId || null;
  }

  if (actor.role !== ROLE.PIC) {
    throw new AppError('Anda tidak berhak melihat daftar driver', 403);
  }

  const pic = await User.findOne({
    where: {
      id: actor.id,
      is_active: true,
    },
    attributes: ['default_location_id'],
  });

  if (!pic) {
    throw new AppError('Data PIC tidak ditemukan atau tidak aktif', 404);
  }

  if (!pic.default_location_id) {
    throw new AppError('PIC belum memiliki lokasi default', 400);
  }

  return pic.default_location_id;
};

export const getProfileService = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: [
      'id',
      'employee_id',
      'name',
      'email',
      'role',
      'phone',
      'position',
      'default_location_id',
      'is_active',
      'created_at',
      'updated_at',
    ],
  });

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  const plainUser = typeof user.toJSON === 'function' ? user.toJSON() : user;

  const [defaultLocation, authLocation, userRolesData] = await Promise.all([
    Location.findByPk(plainUser.default_location_id, {
      attributes: ['id', 'name', 'code', 'address', 'pickup_assignment_mode'],
    }),
    Location.findByPk(plainUser.default_location_id, {
      attributes: ['id', 'name', 'code', 'pickup_assignment_mode'],
    }),
    UserRole.findAll({
      where: { user_id: plainUser.id },
      attributes: ['id', 'role'],
      order: [['created_at', 'ASC']],
    }),
  ]);

  const roles = [
    ...new Set(
      [plainUser.role, ...userRolesData.map((item) => item.role)].filter(
        Boolean
      )
    ),
  ];

  return {
    id: plainUser.id,
    employee_id: plainUser.employee_id,
    name: plainUser.name,
    email: plainUser.email,
    role: plainUser.role,
    roles,
    phone: plainUser.phone,
    position: plainUser.position,
    default_location_id: plainUser.default_location_id,
    is_active: plainUser.is_active,
    created_at: plainUser.created_at,
    updated_at: plainUser.updated_at,
    location: authLocation,
    defaultLocation,
  };
};

export const updateProfileService = async (userId, payload) => {
  const user = await User.findByPk(userId);

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  const safePayload = {};
  const editableFields = ['name', 'email', 'phone'];

  editableFields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(payload, field)) {
      safePayload[field] = payload[field];
    }
  });

  await user.update(safePayload);

  return getProfileService(userId);
};

export const searchUsersService = async ({
  q = '',
  locationId = null,
  role = null,
  excludeSelf = false,
  currentUserId = null,
} = {}) => {
  const keyword = typeof q === 'string' ? q.trim() : '';

  const whereCondition = {
    is_active: true,
  };

  if (excludeSelf && currentUserId) {
    whereCondition.id = { [Op.ne]: currentUserId };
  }

  if (locationId) {
    whereCondition.default_location_id = locationId;
  }

  if (keyword) {
    whereCondition[Op.or] = [
      { name: { [Op.like]: `%${keyword}%` } },
      { email: { [Op.like]: `%${keyword}%` } },
      { employee_id: { [Op.like]: `%${keyword}%` } },
    ];
  }

  const users = await User.findAll({
    where: whereCondition,
    attributes: [
      'id',
      'employee_id',
      'name',
      'email',
      'role',
      'phone',
      'position',
      'default_location_id',
    ],
    include: [
      {
        model: Location,
        as: 'defaultLocation',
        attributes: ['id', 'name', 'code', 'address', 'pickup_assignment_mode'],
      },
      {
        model: UserRole,
        as: 'userRoles',
        attributes: ['id', 'role'],
        required: Boolean(role),
        ...(role ? { where: { role } } : {}),
      },
    ],
    order: [['name', 'ASC']],
    limit: 15,
  });

  return users.map(serializeUser);
};

export const getDriversByPicLocationService = async (
  actor,
  { location_id: requestedLocationId } = {}
) => {
  const locationId = await resolveDriverLocationId(actor, requestedLocationId);

  const drivers = await User.findAll({
    where: {
      is_active: true,
      ...(locationId ? { default_location_id: locationId } : {}),
    },
    attributes: [
      'id',
      'employee_id',
      'name',
      'phone',
      'position',
      'default_location_id',
    ],
    include: [
      {
        model: UserRole,
        as: 'userRoles',
        attributes: [],
        required: true,
        where: { role: ROLE.DRIVER },
      },
      {
        model: Location,
        as: 'defaultLocation',
        attributes: ['id', 'name', 'code', 'pickup_assignment_mode'],
        required: Boolean(locationId),
      },
    ],
    order: [['name', 'ASC']],
  });

  if (!drivers.length) {
    return [];
  }

  const driverIds = drivers.map((driver) => driver.id);

  const activeTrips = await DriverTrip.findAll({
    where: {
      driver_id: {
        [Op.in]: driverIds,
      },

      status: {
        [Op.in]: ACTIVE_DRIVER_TRIP_STATUSES,
      },
    },

    include: [
      {
        association: 'fromLocation',
        attributes: ['id', 'name', 'code'],
      },
      {
        association: 'toLocation',
        attributes: ['id', 'name', 'code'],
        required: false,
      },
      {
        association: 'box',
        attributes: ['id', 'code', 'name', 'status'],
      },
      {
        association: 'cancellationRequests',
        required: false,
        where: {
          status: PICKUP_CANCELLATION_STATUS.PENDING,
        },
      },
    ],

    order: [['created_at', 'DESC']],
  });

  const activeTripByDriver = new Map();

  for (const trip of activeTrips) {
    if (!activeTripByDriver.has(trip.driver_id)) {
      activeTripByDriver.set(trip.driver_id, trip);
    }
  }

  return drivers.map((driver) => {
    const activeTrip = activeTripByDriver.get(driver.id) || null;

    return {
      ...driver.toJSON(),

      status: activeTrip ? 'busy' : 'available',

      activeTrip,
    };
  });
};

export const getDriverAssignmentOptionsService = async () => {
  const drivers = await User.findAll({
    where: {
      is_active: true,
      [Op.or]: [{ role: ROLE.DRIVER }, { '$userRoles.id$': { [Op.ne]: null } }],
    },
    attributes: ['id', 'employee_id', 'name', 'default_location_id'],
    include: [
      {
        model: UserRole,
        as: 'userRoles',
        attributes: [],
        required: false,
        where: { role: ROLE.DRIVER },
      },
      {
        model: Location,
        as: 'defaultLocation',
        attributes: ['id', 'name', 'code'],
        required: false,
        where: { is_active: true },
      },
    ],
    order: [
      ['name', 'ASC'],
      ['employee_id', 'ASC'],
    ],
    subQuery: false,
  });

  if (!drivers.length) return [];

  const activeTrips = await DriverTrip.findAll({
    where: {
      driver_id: { [Op.in]: drivers.map((driver) => driver.id) },
      status: { [Op.in]: ACTIVE_DRIVER_TRIP_STATUSES },
    },
    attributes: ['driver_id'],
    group: ['driver_id'],
    raw: true,
  });
  const busyDriverIds = new Set(activeTrips.map((trip) => trip.driver_id));

  return drivers.map((driver) => {
    const plainDriver = driver.toJSON();
    const isBusy = busyDriverIds.has(plainDriver.id);
    const location = plainDriver.defaultLocation || null;
    const isAssignable = !isBusy && Boolean(location);

    return {
      id: plainDriver.id,
      name: plainDriver.name,
      employee_id: plainDriver.employee_id,
      location,
      availability: isBusy ? 'busy' : 'available',
      is_assignable: isAssignable,
      unavailable_reason: isBusy
        ? 'Sedang bertugas'
        : location
          ? null
          : 'Lokasi belum ditentukan',
    };
  });
};

export const getAllUsersService = async ({
  q,
  role,
  is_active,
  page,
  limit,
}) => {
  const offset = (page - 1) * limit;
  const where = {
    ...buildUserSearchWhere(q),
  };

  if (role) {
    // Nilai enum ROLE pada database menggunakan lowercase.
    where.role = role;
  }

  if (typeof is_active === 'boolean') {
    where.is_active = is_active;
  }

  const { rows, count } = await User.findAndCountAll({
    where,
    attributes: USER_SAFE_ATTRIBUTES,
    include: USER_LIST_INCLUDE,
    distinct: true,
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
    limit,
    offset,
  });

  return {
    rows: rows.map(serializeUser),
    pagination: {
      page,
      limit,
      totalData: count,
      totalPage: Math.ceil(count / limit),
    },
  };
};

export const getUserByIdService = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: USER_SAFE_ATTRIBUTES,
    include: USER_LIST_INCLUDE,
  });

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  return serializeUser(user);
};

export const updateUserByIdService = async (userId, data) => {
  return sequelize.transaction(async (transaction) => {
    const user = await User.findByPk(userId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!user) {
      throw new AppError('User tidak ditemukan', 404);
    }

    const editableFields = [
      'employee_id',
      'name',
      'email',
      'role',
      'phone',
      'position',
      'default_location_id',
      'is_active',
    ];

    const safePayload = {};

    editableFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(data, field)) {
        safePayload[field] = data[field];
      }
    });

    await user.update(safePayload, { transaction });

    // Role default harus selalu tercatat juga di tabel user_roles agar switch-role konsisten.
    if (safePayload.role) {
      await UserRole.findOrCreate({
        where: {
          user_id: user.id,
          role: safePayload.role,
        },
        defaults: {
          user_id: user.id,
          role: safePayload.role,
        },
        transaction,
      });
    }

    const updatedUser = await User.findByPk(userId, {
      attributes: USER_SAFE_ATTRIBUTES,
      include: USER_LIST_INCLUDE,
      transaction,
    });

    return serializeUser(updatedUser);
  });
};

export const deleteUserByIdService = async (userId) => {
  const user = await User.findByPk(userId);

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  await user.destroy();

  return true;
};
