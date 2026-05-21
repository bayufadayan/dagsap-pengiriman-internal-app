import bcrypt from 'bcryptjs';

import db from '#database/models/index';
import { generateAccessToken } from '#utils/jwt';
import { AppError } from '#errors/app.error';

const { User, Role } = db;

export const loginService = async ({ email, password }) => {
  const user = await User.findOne({
    where: { email },
    include: [
      {
        model: Role,
        as: 'role',
      },
    ],
  });

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  if (user.in_active) {
    throw new AppError('User account is inactive', 401);
  }

  const token = generateAccessToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  return {
    token,
    user: {
      id: user.id,
      fullname: user.fullname,
      email: user.email,
      role: user.role.name,
    },
  };
};
