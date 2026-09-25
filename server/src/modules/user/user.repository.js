import { Op } from 'sequelize';

import db from '#database/models/index';

const { User } = db;

// FOR AUTH

export const findByIdentifier = async (identifier) => {
  const user = await User.findOne({
    where: {
      [Op.or]: [{ email: identifier }, { employee_id: identifier }],
    },
  });

  return user;
};

export const findById = async (id) => {
  const user = await User.findByPk(id);

  return user;
};

export const findByEmail = async (email) => {
  const user = await User.findOne({
    where: { email: email },
  });

  return user;
};

export const findByResetToken = async (token) => {
  const user = await User.findOne({
    where: {
      reset_password_token: token,
      reset_password_expires: {
        [Op.gt]: new Date(),
      },
    },
  });

  return user;
};

export const create = async ({
  employeeId,
  name,
  email,
  hashedPassword,
  phone,
  defaultRole,
  position,
  defaultLocationId,
}) => {
  const user = await User.create({
    employee_id: employeeId,
    name: name,
    email: email,
    password: hashedPassword,
    phone: phone,
    role: defaultRole,
    position: position,
    default_location_id: defaultLocationId,
  });

  return user;
};

export const updatePassword = async (id, newPassword) => {
  const updateResult = await User.update(
    { password: newPassword },
    { where: { id: id } }
  );

  const affectedRows = updateResult[0];
  const isUpdateSuccess = affectedRows > 0;

  return isUpdateSuccess;
};

export const updatePasswordAndClearResetToken = async (id, newPassword) => {
  const updateResult = await User.update(
    {
      password: newPassword,
      reset_password_token: null,
      reset_password_expires: null,
    },
    { where: { id: id } }
  );

  const affectedRows = updateResult[0];
  const isUpdateSuccess = affectedRows > 0;

  return isUpdateSuccess;
};

export const updateResetTokenById = async (id, token, expiresAt) => {
  const updateResult = await User.update(
    {
      reset_password_token: token,
      reset_password_expires: expiresAt,
    },
    { where: { id: id } }
  );

  const affectedRows = updateResult[0];
  const isUpdateSuccess = affectedRows > 0;

  return isUpdateSuccess;
};

// FOR USER MANAGEMENT

export const findAndCount = async ({
  q,
  employee_id,
  name,
  email,
  role,
  phone,
  position,
  default_location_id,
  is_active,
  sort_by,
  sort_order,
  limit,
  offset,
}) => {
  const where = {};

  if (q) {
    where[Op.or] = [
      { employee_id: { [Op.like]: `%${q}%` } },
      { name: { [Op.like]: `%${q}%` } },
      { email: { [Op.like]: `%${q}%` } },
      { phone: { [Op.like]: `%${q}%` } },
      { position: { [Op.like]: `%${q}%` } },
    ];
  }

  if (employee_id) {
    where.employee_id = {
      [Op.like]: `%${employee_id}%`,
    };
  }

  if (name) {
    where.name = {
      [Op.like]: `%${name}%`,
    };
  }

  if (email) {
    where.email = {
      [Op.like]: `%${email}%`,
    };
  }

  if (role) {
    where.role = role;
  }

  if (phone) {
    where.phone = {
      [Op.like]: `%${phone}%`,
    };
  }

  if (position) {
    where.position = {
      [Op.like]: `%${position}%`,
    };
  }

  if (default_location_id) {
    where.default_location_id = default_location_id;
  }

  if (typeof is_active === 'boolean') {
    where.is_active = is_active;
  }

  return User.findAndCountAll({
    where,

    attributes: {
      exclude: ['password', 'reset_password_token', 'reset_password_expires'],
    },

    include: [
      {
        association: 'defaultLocation',
        attributes: ['id', 'name', 'code'],
      },
      {
        association: 'userRoles',
        attributes: ['role'],
      },
    ],

    distinct: true,

    order: [[sort_by, sort_order]],
    limit,
    offset,
  });
};

export const findDetailById = async (id) => {
  const user = await User.findByPk(id, {
    attributes: {
      exclude: ['password', 'reset_password_token', 'reset_password_expires'],
    },

    include: [
      {
        association: 'defaultLocation',
        attributes: ['id', 'name', 'code'],
      },
      {
        association: 'userRoles',
        attributes: ['role'],
      },
    ],
  });

  return user;
};
