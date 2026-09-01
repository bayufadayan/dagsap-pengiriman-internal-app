import bcrypt from 'bcryptjs';
import { AppError } from '#shared/errors/app.error';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '#shared/utils/jwt';
import * as locationRepository from '#modules/location/location.repository';
import * as userRoleRepository from '#modules/user-role/user-role.repository';
import * as userRepository from '#modules/user/user.repository';

export const loginService = async ({ identifier, password }) => {
  const user = await userRepository.findByIdentifier(identifier);

  if (!user) {
    throw new AppError('Email atau ID Pegawai atau password salah', 401);
  }

  const isPasswordMatch = await bcrypt.compare(password, user.password);
  if (!isPasswordMatch) {
    throw new AppError('Email atau ID Pegawai atau password salah', 401);
  }

  const [userLocation, userRoles] = await Promise.all([
    locationRepository.findById(user.default_location_id, {
      attributes: ['id', 'name', 'code', 'pickup_assignment_mode'],
    }),
    userRoleRepository.findByUserId(user.id),
  ]);

  const additionalRoles = userRoles.map((item) => item.role);
  const roles = [...new Set([user.role, ...additionalRoles])];

  const userInfo = {
    id: user.id,
    name: user.name,
    email: user.email,
    employee_id: user.employee_id,
    role: user.role,
    roles: roles,
    phone: user.phone,
    position: user.position,
    location: userLocation,
  };

  return {
    accessToken: generateAccessToken(userInfo),
    refreshToken: generateRefreshToken(userInfo),
    user: userInfo,
  };
};

export const refreshSessionService = async (token) => {
  let decode;

  if (!token) {
    throw new AppError('Refresh token wajib disertakan', 400);
  }

  try {
    decode = verifyRefreshToken(token);
  } catch {
    throw new AppError(
      'Refresh token tidak valid atau sudah kadaluarsa, silakan login ulang',
      401
    );
  }

  const user = await userRepository.findById(decode.id);

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }
  if (!user.is_active) {
    throw new AppError('Akun tidak aktif', 403);
  }

  const [userLocation, userRoles] = await Promise.all([
    locationRepository.findById(user.default_location_id, {
      attributes: ['id', 'name', 'code', 'pickup_assignment_mode'],
    }),
    userRoleRepository.findByUserId(user.id),
  ]);

  const additionalRoles = userRoles.map((item) => item.role);
  const roles = [...new Set([user.role, ...additionalRoles])];

  const userInfo = {
    id: user.id,
    name: user.name,
    email: user.email,
    employee_id: user.employee_id,
    role: user.role,
    roles: roles,
    phone: user.phone,
    position: user.position,
    location: userLocation,
  };

  return {
    accessToken: generateAccessToken(userInfo),
    refreshToken: generateRefreshToken(userInfo),
    user: userInfo,
  };
};
