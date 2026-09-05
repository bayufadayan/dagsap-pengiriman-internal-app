import { generateAccessToken, generateRefreshToken } from '#shared/utils/jwt';
import * as locationRepository from '#modules/location/location.repository';
import * as userRoleRepository from '#modules/user-role/user-role.repository';
import { REFRESH_TOKEN_MAX_AGE } from './auth.constant.js';

// --------- CONTROLLER HELPER ---------
/**
 * @param {import('express').Response} res
 * @param {string} token
 */
export const setRefreshTokenCookie = (res, token) => {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    maxAge: REFRESH_TOKEN_MAX_AGE,
  });
};

// --------- SERVICE HELPER ---------
const LOCATION_ATTRIBUTES = ['id', 'name', 'code', 'pickup_method'];

export const getUserRolesAndLocation = async (user) => {
  const [location, userRoles] = await Promise.all([
    locationRepository.findById(user.default_location_id, {
      attributes: LOCATION_ATTRIBUTES,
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
  roles,
  phone: user.phone,
  position: user.position,
  location,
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
