import db from '#database/models/index';
import { Op } from 'sequelize';

const { User } = db;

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
  employee_id,
  name,
  email,
  hashedPassword,
  phone,
  defaultRole,
  position,
  default_location_id,
}) => {
  const user = await User.create({
    employee_id: employee_id,
    name: name,
    email: email,
    password: hashedPassword,
    phone: phone,
    role: defaultRole,
    position: position,
    default_location_id: default_location_id,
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
