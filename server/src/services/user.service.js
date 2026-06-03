import { Op } from 'sequelize';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';

const { User, Position, Division, OfficeLocation } = db;
export const getProfileService = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: {
      exclude: ['password', 'reset_password_token', 'reset_password_expires'],
    },
    include: [
      {
        model: Position,
        as: 'position',
        attributes: ['id', 'name'],
        include: [
          {
            model: Division,
            as: 'division',
            attributes: ['id', 'name'],
          },
        ],
      },
      {
        model: OfficeLocation,
        as: 'defaultLocation',
        attributes: ['id', 'name', 'code', 'address', 'building', 'floor', 'room', 'department'],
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

  if (data.fullname) user.fullname = data.fullname;
  if (data.phone) user.phone = data.phone;

  await user.save();

  const updatedUser = user.toJSON();
  delete updatedUser.password;
  delete updatedUser.reset_password_token;
  delete updatedUser.reset_password_expires;

  return updatedUser;
};

export const getAllUsersService = async (queryRole) => {
  const whereCondition = {};

  if (queryRole) {
    whereCondition.role = queryRole.toUpperCase();
  }

  const users = await User.findAll({
    where: whereCondition,
    attributes: { exclude: ['password', 'reset_password_token', 'reset_password_expires'] },
    order: [['createdAt', 'DESC']],
  });

  return users;
};

export const getUserByIdService = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: { exclude: ['password', 'reset_password_token', 'reset_password_expires'] },
    include: [
      {
        model: Position,
        as: 'position',
        attributes: ['id', 'name'],
        include: [
          {
            model: Division,
            as: 'division',
            attributes: ['id', 'name'],
          },
        ],
      },
      {
        model: OfficeLocation,
        as: 'defaultLocation',
        attributes: ['id', 'name', 'code', 'address', 'building', 'floor', 'room', 'department'],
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

  if (data.fullname) user.fullname = data.fullname;
  if (data.phone) user.phone = data.phone;
  if (data.role) user.role = data.role;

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

export const searchUsersService = async (searchQuery) => {
  const users = await User.findAll({
    where: {
      [Op.or]: [
        { fullname: { [Op.like]: `%${searchQuery}%` } },
        { email: { [Op.like]: `%${searchQuery}%` } },
      ],
    },

    attributes: ['id', 'fullname', 'email', 'role', 'phone'],
    limit: 10,
  });

  return users;
};
