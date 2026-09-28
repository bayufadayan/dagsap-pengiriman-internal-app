import bcrypt from 'bcryptjs';

import * as locationRepository from '#modules/location/location.repository';
import * as userRepository from '#modules/user/user.repository';
import * as userRoleRepository from '#modules/user-role/user-role.repository';
import { ROLE } from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';

export const getUsersService = async ({ page, limit, ...filters }) => {
  const offset = (page - 1) * limit;

  const { rows, count } = await userRepository.findAndCount({
    ...filters,
    limit,
    offset,
  });

  return {
    rows,
    pagination: {
      page,
      limit,
      totalData: count,
      totalPage: Math.ceil(count / limit),
    },
  };
};

export const getUserByIdService = async (id) => {
  const user = await userRepository.findDetailById(id);

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  return user;
};

export const createUserService = async ({
  employeeId,
  name,
  email,
  password,
  role,
  phone,
  position,
  defaultLocationId,
}) => {
  const existingEmployeeId = await userRepository.findByEmployeeId(employeeId);

  if (existingEmployeeId) {
    throw new AppError('NIK Karyawan sudah terdaftar', 409);
  }

  if (email) {
    const existingEmail = await userRepository.findByEmail(email);

    if (existingEmail) {
      throw new AppError('Email sudah terdaftar', 409);
    }
  }

  if (defaultLocationId) {
    const location = await locationRepository.findById(defaultLocationId);

    if (!location) {
      throw new AppError('Lokasi tidak ditemukan', 404);
    }
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const defaultRole = role ?? ROLE.USER;

  const newUser = await userRepository.create({
    employeeId,
    name,
    email,
    hashedPassword,
    phone,
    defaultRole,
    position,
    defaultLocationId,
  });

  await userRoleRepository.create({
    userId: newUser.id,
    role: defaultRole,
  });

  return userRepository.findDetailById(newUser.id);
};

export const updateUserService = async (id, payload) => {
  const user = await userRepository.findById(id);

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  if (payload.employee_id !== undefined) {
    const existingEmployeeId = await userRepository.findByEmployeeId(
      payload.employee_id
    );

    if (existingEmployeeId && existingEmployeeId.id !== id) {
      throw new AppError('NIK Karyawan sudah terdaftar', 409);
    }
  }

  if (payload.email !== undefined && payload.email !== null) {
    const existingEmail = await userRepository.findByEmail(payload.email);

    if (existingEmail && existingEmail.id !== id) {
      throw new AppError('Email sudah terdaftar', 409);
    }
  }

  if (
    payload.default_location_id !== undefined &&
    payload.default_location_id !== null
  ) {
    const location = await locationRepository.findById(
      payload.default_location_id
    );

    if (!location) {
      throw new AppError('Lokasi tidak ditemukan', 404);
    }
  }

  if (payload.role !== undefined) {
    const userRoles = await userRoleRepository.findByUserId(id);

    const hasRole = userRoles.some((item) => item.role === payload.role);

    if (!hasRole) {
      await userRoleRepository.create({
        userId: id,
        role: payload.role,
      });
    }
  }

  const updatedUser = await userRepository.updateById(id, {
    employeeId: payload.employee_id,
    name: payload.name,
    email: payload.email,
    role: payload.role,
    phone: payload.phone,
    position: payload.position,
    defaultLocationId: payload.default_location_id,
    isActive: payload.is_active,
  });

  return updatedUser;
};

export const deleteUserService = async (id) => {
  const user = await userRepository.findById(id);

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  await userRepository.deleteById(id);

  return true;
};

export const updateMyNavigationModeService = async (userId, navigationMode) => {
  const user = await userRepository.findById(userId);

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  if (!user.is_active) {
    throw new AppError('Akun tidak aktif', 403);
  }

  await userRepository.updateNavigationModeById(userId, navigationMode);

  return { navigation_mode: navigationMode };
};
