import bcrypt from 'bcryptjs';
import db from '#database/models/index';
import { generateAccessToken } from '#utils/jwt';
import { AppError } from '#errors/app.error';

const { User } = db;

export const loginService = async ({ email, password }) => {
  const user = await User.findOne({ where: { email } });

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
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
      role: user.role,
    },
  };
};

export const registerService = async ({ fullname, email, password, phone, role }) => {
  const isEmailExist = await User.findOne({ where: { email } });
  if (isEmailExist) {
    throw new AppError('Email sudah terdaftar', 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await User.create({
    fullname,
    email,
    password: hashedPassword,
    phone,
    role: role || 'USER',
  });

  return {
    id: newUser.id,
    fullname: newUser.fullname,
    email: newUser.email,
    role: newUser.role,
    phone: newUser.phone,
  };
};
