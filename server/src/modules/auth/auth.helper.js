import * as locationRepository from '#modules/location/location.repository';
import * as userRoleRepository from '#modules/user-role/user-role.repository';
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
  const [location, userRoles] = await Promise.all([
    locationRepository.findById(user.default_location_id, {
      attributes: ['id', 'name', 'code', 'pickup_method'],
    }),
    userRoleRepository.findByUserId(user.id),
  ]);

  const additionalRoles = userRoles.map((item) => item.role);
  const roles = [...new Set([user.role, ...additionalRoles])];

  return { roles, location };
};

export const buildUserInfo = (user, { roles, location, activeRole }) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  employee_id: user.employee_id,
  role: activeRole,
  primary_role: user.role,
  roles: roles,
  navigation_mode: user.navigation_mode,
  phone: user.phone,
  position: user.position,
  location: location,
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
