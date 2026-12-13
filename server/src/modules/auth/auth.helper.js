import * as baUserRoleRepository from '#modules/berita-acara/ba-user-role/ba-user-role.repository';
import * as driverAccessRepository from '#modules/driver-access/driver-access.repository';
import * as locationRepository from '#modules/location/location.repository';
import * as userRoleRepository from '#modules/user-role/user-role.repository';
import { DRIVER_ACCESS } from '#shared/constants/enum.constants';
import { generateAccessToken, generateRefreshToken } from '#shared/utils/jwt';

import { REFRESH_TOKEN_MAX_AGE } from './auth.constant.js';

// --------- CONTROLLER HELPER ---------
/**
 * @param {import('express').Response} res
 * @param {string} token
 */
export const setRefreshTokenCookie = (res, token) => {
  res.cookie('refresh_token', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    maxAge: REFRESH_TOKEN_MAX_AGE,
  });
};

// --------- SERVICE HELPER ---------
export const getUserRolesAndLocation = async (user) => {
  const [location, userRoles, driverAccess, baUserRoles] = await Promise.all([
    locationRepository.findById(user.default_location_id, {
      attributes: ['id', 'name', 'code', 'pickup_method'],
    }),
    userRoleRepository.findByUserId(user.id),
    driverAccessRepository.findByUserIdAndAccessKey(
      user.id,
      DRIVER_ACCESS.EXECUTIVE_DRIVER
    ),
    baUserRoleRepository.findByUserId(user.id),
  ]);

  const additionalRoles = userRoles.map((item) => item.role);
  const roles = [...new Set([user.role, ...additionalRoles])];

  const apps =
    baUserRoles.length > 0
      ? [
          {
            code: 'berita_acara',
            access: true,
            roles: baUserRoles.map((item) => item.role),
          },
        ]
      : [];

  return {
    roles,
    location,
    driverAccess: driverAccess?.access_key ?? null,
    apps,
  };
};

export const buildUserInfo = (
  user,
  { roles, location, activeRole, driverAccess, apps }
) => ({
  id: user.id,
  employee_id: user.employee_id,
  name: user.name,
  email: user.email,
  role: activeRole,
  primary_role: user.role,
  roles: roles,
  driver_access: driverAccess ?? null,
  navigation_mode: user.navigation_mode,
  phone: user.phone,
  position: user.position,
  location: location,
  apps: apps,
});

export const buildAuthSession = (userInfo) => {
  const tokenPayload = {
    id: userInfo.id,
    role: userInfo.role,
  };

  return {
    accessToken: generateAccessToken(tokenPayload),
    refreshToken: generateRefreshToken(tokenPayload),
    user: userInfo,
  };
};
