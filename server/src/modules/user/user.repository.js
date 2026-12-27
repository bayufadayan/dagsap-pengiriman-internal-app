import { literal, Op } from 'sequelize';

import db from '#database/models/index';
import { ROLE } from '#shared/constants/enum.constants';

const { User, sequelize } = db;

export const findByIdentifier = async (identifier) => {
  const user = await User.findOne({
    where: {
      [Op.or]: [{ email: identifier }, { employee_id: identifier }],
    },
  });

  return user;
};

export const findById = async (id) => {
  const user = await User.findByPk(id, { attributes: { exclude: ['signature_url'] } });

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
  transaction,
}) => {
  const user = await User.create(
    {
      employee_id: employeeId,
      name: name,
      email: email,
      password: hashedPassword,
      phone: phone,
      role: defaultRole,
      position: position,
      default_location_id: defaultLocationId,
    },
    { transaction: transaction }
  );

  return user;
};

export const updatePassword = async (id, newPassword) => {
  const updateResult = await User.update({ password: newPassword }, { where: { id: id } });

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
  has_role,
  exclude,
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

  if (has_role) {
    where[Op.and] = [
      {
        [Op.or]: [
          { role: has_role },
          {
            id: {
              [Op.in]: literal(
                `(SELECT user_id FROM user_roles WHERE role = ${sequelize.escape(has_role)})`
              ),
            },
          },
        ],
      },
    ];
  }

  if (exclude) {
    where.id = { [Op.ne]: exclude };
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
      exclude: ['password', 'reset_password_token', 'reset_password_expires', 'signature_url'],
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
      exclude: ['password', 'reset_password_token', 'reset_password_expires', 'signature_url'],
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

export const findByEmployeeId = async (employeeId) => {
  const user = await User.findOne({
    where: {
      employee_id: employeeId,
    },
  });

  return user;
};

export const updateById = async (
  id,
  { employeeId, name, email, role, phone, position, defaultLocationId, isActive }
) => {
  const updateData = {};

  if (employeeId !== undefined) {
    updateData.employee_id = employeeId;
  }

  if (name !== undefined) {
    updateData.name = name;
  }

  if (email !== undefined) {
    updateData.email = email;
  }

  if (role !== undefined) {
    updateData.role = role;
  }

  if (phone !== undefined) {
    updateData.phone = phone;
  }

  if (position !== undefined) {
    updateData.position = position;
  }

  if (defaultLocationId !== undefined) {
    updateData.default_location_id = defaultLocationId;
  }

  if (isActive !== undefined) {
    updateData.is_active = isActive;
  }

  await User.update(updateData, {
    where: {
      id,
    },
  });

  return findDetailById(id);
};

export const deleteById = async (id) => {
  return User.destroy({
    where: {
      id,
    },
  });
};

export const updateNavigationModeById = async (id, navigationMode) => {
  await User.update({ navigation_mode: navigationMode }, { where: { id: id } });
};

export const findActiveUserForUpdate = (id, transaction) =>
  User.findOne({
    where: { id, is_active: true },
    attributes: ['id'],
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

export const updateSignatureById = (id, signatureUrl, transaction) =>
  User.update({ signature_url: signatureUrl }, { where: { id }, transaction });

export const findSignatureById = (id, transaction) =>
  User.findByPk(id, { attributes: ['signature_url', 'is_active'], transaction });

export const updatePrimaryRoleById = async (id, primaryRole, transaction) => {
  await User.update(
    { role: primaryRole },
    {
      where: { id: id },
      transaction: transaction,
    }
  );
};

// OTHER DOMAIN USED
export const findActiveUserWithRolesById = (id, transaction) => {
  return User.findOne({
    where: {
      id,
      is_active: true,
    },
    attributes: ['id', 'role'],
    include: [
      {
        association: 'userRoles',
        attributes: ['role'],
        required: false,
      },
    ],
    transaction,
  });
};

export const findAllByIds = (ids) => {
  return User.findAll({
    where: {
      id: ids,
    },
    attributes: { exclude: ['signature_url'] },
  });
};

export const findProfileById = (id) => {
  return User.findByPk(id, {
    attributes: [
      'id',
      'name',
      'email',
      'employee_id',
      'phone',
      'position',
      'signature_url',
      'role',
      'navigation_mode',
    ],
    include: [
      {
        association: 'defaultLocation',
        attributes: ['id', 'code', 'name', 'city'],
      },
      {
        association: 'userRoles',
        attributes: ['role'],
      },
    ],
  });
};

export const findActiveDriversByLocationId = (locationId) => {
  return User.findAll({
    where: {
      default_location_id: locationId,
      is_active: true,

      [Op.or]: [
        {
          role: ROLE.DRIVER,
        },
        {
          '$userRoles.role$': ROLE.DRIVER,
        },
      ],
    },

    attributes: ['id', 'name', 'phone', 'position', 'role'],

    include: [
      {
        association: 'userRoles',
        attributes: ['role'],
        required: false,
      },
    ],

    order: [['name', 'ASC']],
  });
};

export const findActiveCouriersByLocationId = (locationId) => {
  return User.findAll({
    where: {
      default_location_id: locationId,
      is_active: true,
      [Op.or]: [
        { role: ROLE.COURIER },
        { '$userRoles.role$': ROLE.COURIER },
      ],
    },
    attributes: ['id', 'name', 'phone'],
    include: [
      {
        association: 'userRoles',
        attributes: ['role'],
        required: false,
      },
    ],
    order: [['name', 'ASC']],
  });
};

export const findActiveUserWithRolesForUpdate = (id, transaction) => {
  return User.findOne({
    where: {
      id,
      is_active: true,
    },

    attributes: ['id', 'name', 'role', 'default_location_id'],

    include: [
      {
        association: 'userRoles',
        attributes: ['role'],
        required: false,
      },
    ],

    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};
