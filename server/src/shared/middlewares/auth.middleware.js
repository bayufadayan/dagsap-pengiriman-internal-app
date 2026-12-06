import jwt from 'jsonwebtoken';

import * as userRepository from '#modules/user/user.repository';
import * as userRoleRepository from '#modules/user-role/user-role.repository';
import { AppError } from '#shared/errors/app.error';

export const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Token tidak ditemukan', 401));
  }

  const token = authHeader.split(' ')[1];
  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('Token sudah kedaluwarsa', 401));
    }

    return next(new AppError('Token tidak valid', 401));
  }

  try {
    const user = await userRepository.findById(decoded.id);

    if (!user || !user.is_active) {
      return next(new AppError('Akun tidak ditemukan atau tidak aktif', 401));
    }

    const userRoles = await userRoleRepository.findByUserId(user.id);
    const roles = [user.role];

    for (const userRole of userRoles) {
      if (!roles.includes(userRole.role)) {
        roles.push(userRole.role);
      }
    }

    req.user = {
      ...decoded,
      role: roles.includes(decoded.role) ? decoded.role : user.role,
      primary_role: user.role,
      default_location_id: user.default_location_id,
      roles: roles,
    };

    return next();
  } catch (error) {
    return next(error);
  }
};

export const authorize = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('User belum terautentikasi', 401));
    }

    let isAllowed = false;

    for (const role of req.user.roles) {
      if (allowedRoles.includes(role)) {
        isAllowed = true;
        break;
      }
    }

    if (!isAllowed) {
      return next(new AppError('Akses ditolak', 403));
    }

    return next();
  };
};
