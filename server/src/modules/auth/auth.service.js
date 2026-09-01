import bcrypt from 'bcryptjs';
import { AppError } from '#shared/errors/app.error';
import { generateAccessToken, generateRefreshToken } from '#shared/utils/jwt';
import { findById as findLocationById } from '#modules/location/location.repository';
import { findRolesByUserId } from '#modules/user-role/user-role.repository';
import { findByIdentifier as findUserByIdentifier } from '#modules/user/user.repository';

export const loginService = async ({ identifier, password }) => {
  const user = await findUserByIdentifier(identifier);

  if (!user) {
    throw new AppError('NIK Pegawai atau password salah', 401);
  }

  const isPasswordMatch = await bcrypt.compare(password, user.password);
  if (!isPasswordMatch) {
    throw new AppError('NIK Pegawai atau password salah', 401);
  }

  const [userLocation, userRoles] = await Promise.all([
    findLocationById(user.default_location_id, {
      attributes: ['id', 'name', 'code', 'pickup_assignment_mode'],
    }),
    findRolesByUserId(user.id),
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
