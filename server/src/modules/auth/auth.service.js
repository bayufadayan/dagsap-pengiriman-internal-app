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
    throw new AppError('Email atau NIK Karyawan atau password salah', 401);
  }

  const isPasswordMatch = await bcrypt.compare(password, user.password);
  if (!isPasswordMatch) {
    throw new AppError('Email atau NIK Karyawan atau password salah', 401);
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
    role: roles.includes(decode.role) ? decode.role : user.role,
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
  if (email) {
    const isEmailExist = await userRepository.findByIdentifier(email);
    if (isEmailExist) {
      throw new AppError('Email sudah terdaftar', 409);
    }
  }

  const isEmployeeIdUnique = await userRepository.findByIdentifier(employee_id);
  if (isEmployeeIdUnique) {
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

  const userRoles = await userRoleRepository.findByUserId(userId);
  const additionalRoles = userRoles.map((item) => item.role);
  const roles = [...new Set([user.role, ...additionalRoles])];

  if (!roles.includes(requestedRole)) {
    throw new AppError('Role tidak tersedia untuk akun ini', 403);
  }

  const userLocation = await locationRepository.findById(
    user.default_location_id,
    {
      attributes: ['id', 'name', 'code', 'pickup_assignment_mode'],
    }
  );

  const userInfo = {
    id: user.id,
    name: user.name,
    email: user.email,
    employee_id: user.employee_id,
    role: requestedRole,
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
