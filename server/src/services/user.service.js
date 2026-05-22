import db from '#database/models/index';
import { AppError } from '#errors/app.error';

const { User } = db;
export const getProfileService = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: { exclude: ['password', 'reset_password_token', 'reset_password_expires'] },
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
