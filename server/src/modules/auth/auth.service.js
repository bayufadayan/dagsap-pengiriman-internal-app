import bcrypt from 'bcryptjs';
import { AppError } from '#shared/errors/app.error';
import { verifyRefreshToken } from '#shared/utils/jwt';
import * as userRoleRepository from '#modules/user-role/user-role.repository';
import * as userRepository from '#modules/user/user.repository';
import {
  buildAuthSession,
  buildUserInfo,
  getUserRolesAndLocation,
} from './auth.helper.js';

export const loginService = async ({ identifier, password }) => {
  const user = await userRepository.findByIdentifier(identifier);

  if (!user) {
    throw new AppError('Email atau NIK Karyawan atau password salah', 401);
  }

  const isPasswordMatch = await bcrypt.compare(password, user.password);
  if (!isPasswordMatch) {
    throw new AppError('Email atau NIK Karyawan atau password salah', 401);
  }

  const { roles, location } = await getUserRolesAndLocation(user);
  const userInfo = buildUserInfo(user, {
    roles,
    location,
    activeRole: user.role,
  });

  return buildAuthSession(userInfo);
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

  const { roles, location } = await getUserRolesAndLocation(user);
  const activeRole = roles.includes(decode.role) ? decode.role : user.role;
  const userInfo = buildUserInfo(user, { roles, location, activeRole });

  return buildAuthSession(userInfo);
};

export const registerService = async ({
  employee_id,
  name,
  email,
  password,
  phone,
  role,
  position,
  default_location_id,
}) => {
  const checkEmailPromise = email
    ? userRepository.findByIdentifier(email)
    : null;
  const checkEmployeeIdPromise = userRepository.findByIdentifier(employee_id);

  const [existingEmail, existingEmployeeId] = await Promise.all([
    checkEmailPromise,
    checkEmployeeIdPromise,
  ]);

  if (existingEmail) {
    throw new AppError('Email sudah terdaftar', 409);
  }
  if (existingEmployeeId) {
    throw new AppError('NIK Karyawan sudah terdaftar', 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const defaultRole = role || 'user';

  const newUser = await userRepository.create({
    employee_id,
    name,
    email,
    hashedPassword,
    phone,
    defaultRole,
    position,
    default_location_id,
  });

  await userRoleRepository.create({
    userId: newUser.id,
    role: defaultRole,
  });

  return {
    id: newUser.id,
    employee_id: newUser.employee_id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    roles: [defaultRole],
    phone: newUser.phone,
    position: newUser.position,
    default_location_id: newUser.default_location_id,
  };
};

export const switchRoleService = async ({ userId, role }) => {
  const requestedRole = role.trim().toLowerCase();

  const user = await userRepository.findById(userId);
  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }
  if (!user.is_active) {
    throw new AppError('Akun tidak aktif', 403);
  }

  const { roles, location } = await getUserRolesAndLocation(user);
  if (!roles.includes(requestedRole)) {
    throw new AppError('Role tidak tersedia untuk akun ini', 403);
  }

  const userInfo = buildUserInfo(user, {
    roles,
    location,
    activeRole: requestedRole,
  });

  return buildAuthSession(userInfo);
};
