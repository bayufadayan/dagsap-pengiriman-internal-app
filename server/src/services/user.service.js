import { Op } from 'sequelize';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';

const { User, Location } = db;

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
    attributes: {
      exclude: ['password', 'reset_password_token', 'reset_password_expires'],
    },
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

export const updateProfileService = async (userId, data) => {
  const user = await User.findByPk(userId);
  if (!user) throw new AppError('User tidak ditemukan', 404);

  if (data.name) user.name = data.name;
  if (data.email) user.email = data.email;
  if (data.phone) user.phone = data.phone;

  await user.save();

  const updatedUser = user.toJSON();
  delete updatedUser.password;
  delete updatedUser.reset_password_token;
  delete updatedUser.reset_password_expires;

  return updatedUser;
};

export const searchUsersService = async ({
  searchQuery = '',
  locationId = null,
  roleQuery = null,
  currentUserId = null,
} = {}) => {
  const keyword = typeof searchQuery === 'string' ? searchQuery.trim() : '';

  const whereCondition = {
    is_active: true,
  };

  if (currentUserId) {
    whereCondition.id = {
      [Op.ne]: currentUserId,
    };
  }

  if (locationId) {
    whereCondition.default_location_id = locationId;
  }

  if (roleQuery) {
    whereCondition.role = roleQuery;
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
        attributes: ['id', 'name', 'code', 'address'],
      },
    ],
    order: [['name', 'ASC']],
    limit: 10,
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
