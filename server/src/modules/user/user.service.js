import sequelize from '#config/db.config';
import * as driverAccessRepository from '#modules/driver-access/driver-access.repository';
import {
  attachImageToSource,
  detachImagesFromSource,
} from '#modules/image-management/image-management.repository';
import * as locationRepository from '#modules/location/location.repository';
import { IMAGE_SOURCE_TYPE, MAX_IMAGE_SIZE } from '#modules/upload/upload.constant';
import { uploadImagesService } from '#modules/upload/upload.service';
import * as userRepository from '#modules/user/user.repository';
import * as userRoleRepository from '#modules/user-role/user-role.repository';
import { DRIVER_ACCESS } from '#shared/constants/enum.constants';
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

export const updateUserService = async (id, payload) => {
  const user = await userRepository.findById(id);

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  if (payload.employee_id !== undefined) {
    const existingEmployeeId = await userRepository.findByEmployeeId(payload.employee_id);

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

  if (payload.default_location_id !== undefined && payload.default_location_id !== null) {
    const location = await locationRepository.findById(payload.default_location_id);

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

export const replaceUserRolesService = async (id, primaryRole, roles) => {
  const user = await userRepository.findById(id);

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  const uniqueRoles = [];

  for (const role of roles) {
    if (!uniqueRoles.includes(role)) {
      uniqueRoles.push(role);
    }
  }

  if (!uniqueRoles.includes(primaryRole)) {
    throw new AppError('primary_role harus ada di dalam roles', 400);
  }

  await sequelize.transaction(async (transaction) => {
    await userRepository.updatePrimaryRoleById(id, primaryRole, transaction);
    await userRoleRepository.deleteByUserId(id, transaction);

    for (const role of uniqueRoles) {
      await userRoleRepository.create({
        userId: id,
        role: role,
        transaction: transaction,
      });
    }
  });

  return userRepository.findDetailById(id);
};

export const getMyProfileService = async (userId) => {
  const user = await userRepository.findProfileById(userId);
  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  const roles = [user.role];
  for (const userRole of user.userRoles) {
    if (!roles.includes(userRole.role)) {
      roles.push(userRole.role);
    }
  }

  const driverAccess = await driverAccessRepository.findByUserIdAndAccessKey(
    user.id,
    DRIVER_ACCESS.EXECUTIVE_DRIVER
  );

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    employee_id: user.employee_id,
    phone: user.phone,
    position: user.position,
    signature_url: user.signature_url,
    location: user.defaultLocation
      ? {
          id: user.defaultLocation.id,
          code: user.defaultLocation.code,
          name: user.defaultLocation.name,
          city: user.defaultLocation.city,
        }
      : null,
    primary_role: user.role,
    roles: roles,
    driver_access: driverAccess?.access_key ?? null,
  };
};

export const updateMySignatureService = async (userId, files) => {
  if (!Array.isArray(files) || files.length !== 1 || files[0].fieldname !== 'file') {
    throw new AppError('Upload satu tanda tangan menggunakan field file', 400);
  }

  const file = files[0];
  const pngHeader = Buffer.from('89504e470d0a1a0a', 'hex');
  if (
    file.mimetype !== 'image/png' ||
    file.buffer.length < 45 ||
    file.buffer.length > MAX_IMAGE_SIZE ||
    !file.buffer.subarray(0, 8).equals(pngHeader) ||
    file.buffer.readUInt32BE(8) !== 13 ||
    file.buffer.toString('ascii', 12, 16) !== 'IHDR' ||
    file.buffer.toString('ascii', file.buffer.length - 8, file.buffer.length - 4) !== 'IEND'
  ) {
    throw new AppError('Tanda tangan harus berupa file PNG yang valid', 400);
  }

  const width = file.buffer.readUInt32BE(16);
  const height = file.buffer.readUInt32BE(20);
  if (!width || width !== height || width > 2048) {
    throw new AppError('Ukuran tanda tangan harus persegi, maksimal 2048 piksel', 400);
  }

  return sequelize.transaction(async (transaction) => {
    const images = await uploadImagesService({
      files,
      sourceType: IMAGE_SOURCE_TYPE.USER_SIGNATURE,
      uploadedById: userId,
      transaction,
    });
    const user = await userRepository.findActiveUserForUpdate(userId, transaction);
    if (!user) throw new AppError('Akun tidak ditemukan atau tidak aktif', 403);

    const image = images.file;
    const attached = await attachImageToSource({
      imageId: image.image_management_id,
      sourceType: IMAGE_SOURCE_TYPE.USER_SIGNATURE,
      sourceRowId: userId,
      userId,
      transaction,
    });
    if (attached !== 1) throw new AppError('Tanda tangan gagal dihubungkan', 409);

    await detachImagesFromSource({
      sourceType: IMAGE_SOURCE_TYPE.USER_SIGNATURE,
      sourceRowId: userId,
      keepImageId: image.image_management_id,
      transaction,
    });
    await userRepository.updateSignatureById(userId, image.image_url, transaction);
    return { signature_url: image.image_url };
  });
};
