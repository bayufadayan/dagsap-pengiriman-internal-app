import bcrypt from 'bcryptjs';
import db from '#database/models/index';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '#utils/jwt';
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

  const tokenPayload = {
    id: user.id,
    email: user.email,
    role: user.role,
  };

  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      fullname: user.fullname,
      email: user.email,
      role: user.role,
    },
  };
};

export const refreshSessionService = async (token) => {
  if (!token) {
    throw new AppError('Refresh token wajib disertakan', 400);
  }

  try {
    const decoded = verifyRefreshToken(token);
    const newAccessToken = generateAccessToken({
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    });

    return { accessToken: newAccessToken };
  } catch {
    throw new AppError(
      'Refresh token tidak valid atau sudah kedaluwarsa, silakan login ulang',
      401
    );
  }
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

export const changePasswordService = async (userId, { oldPassword, newPassword }) => {
  const user = await User.findByPk(userId);
  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
  if (!isPasswordValid) {
    throw new AppError('Password lama tidak sesuai', 401);
  }

  const hashedNewPassword = await bcrypt.hash(newPassword, 10);
  
  user.password = hashedNewPassword;
  await user.save();

  return true;
};
