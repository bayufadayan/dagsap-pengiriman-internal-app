import { Op } from 'sequelize';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';

const { User, UserRole,Location } = db;

// HELPER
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

// SERVICE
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
      attributes: ['id', 'name', 'code', 'address'],
    }),
    Location.findByPk(plainUser.default_location_id, {
      attributes: ['id', 'name', 'code'],
    }),
    UserRole.findAll({
      where: { user_id: plainUser.id },
      attributes: ['role'],
      order: [['created_at', 'ASC']],
    }),
  ]);

  const roles = [
    ...new Set([plainUser.role, ...userRolesData.map((item) => item.role)].filter(Boolean)),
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

export const searchUsersService = async ({ q = '', locationId = null, role = null, excludeSelf = false, currentUserId = null } = {}) => {
  const keyword = typeof q === 'string' ? q.trim() : '';

  const whereCondition = {
    is_active: true,
  };

  if (excludeSelf && currentUserId) {
    whereCondition.id = {
      [Op.ne]: currentUserId,
    };
  }

  if (locationId) {
    whereCondition.default_location_id = locationId;
  }

  if (role) {
    whereCondition.role = role;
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
    attributes: ['id', 'employee_id', 'name', 'email', 'role', 'phone', 'position', 'default_location_id',],
    include: [
      {
        model: Location,
        as: 'defaultLocation',
        attributes: ['id', 'name', 'code', 'address'],
      },
    ],
    order: [['name', 'ASC']],
    limit: 15,
  });

  return users;
};

export const getAllUsersService = async ({ q, role, is_active, page, limit }) => {
  const offset = (page - 1) * limit;
  const where = {
    ...buildUserSearchWhere(q),
  };

  if (role) {
    where.role = role.toUpperCase();
  }

  if (typeof is_active === 'boolean') {
    where.is_active = is_active;
  }

  const { rows, count } = await User.findAndCountAll({
    where,
    attributes: { exclude: ['password', 'reset_password_token', 'reset_password_expires'] },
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

export const getUserByIdService = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: { exclude: ['password', 'reset_password_token', 'reset_password_expires'] },
    include: [
      {
        model: Location,
        as: 'defaultLocation',
        attributes: ['id', 'name', 'code', 'address'],
      },
    ],
  });

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  return user;
};

export const updateUserByIdService = async (userId, data) => {
  const user = await User.findByPk(userId);
  if (!user) throw new AppError('User tidak ditemukan', 404);

  if (data.employee_id) user.employee_id = data.employee_id;
  if (data.name) user.name = data.name;
  if (data.email) user.email = data.email;
  if (data.role) user.role = data.role;
  if (data.phone) user.phone = data.phone;
  if (data.default_location_id) user.default_location_id = data.default_location_id;

  await user.save();

  const updatedUser = user.toJSON();
  delete updatedUser.password;
  delete updatedUser.reset_password_token;
  delete updatedUser.reset_password_expires;

  return updatedUser;
};

export const deleteUserByIdService = async (userId) => {
  const user = await User.findByPk(userId);
  if (!user) throw new AppError('User tidak ditemukan', 404);

  await user.destroy();

  return true;
};
