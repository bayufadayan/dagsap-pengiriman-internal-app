import { asyncHandler } from '#shared/utils/async-handler';
import { setRefreshTokenCookie } from './auth.helper.js';
import {
  loginService,
  refreshSessionService,
  registerService,
  switchRoleService,
} from './auth.service.js';
import {
  loginSchema,
  registerSchema,
  switchRoleSchema,
} from './auth.validation.js';

export const loginController = asyncHandler(async (req, res) => {
  const validatedData = loginSchema.parse(req.body);
  const { accessToken, refreshToken, user } = await loginService(validatedData);

  setRefreshTokenCookie(res, refreshToken);

  return res.status(200).json({
    success: true,
    message: 'Login berhasil',
    data: {
      accessToken,
      user,
    },
  });
});

export const refreshSessionController = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  const {
    accessToken,
    refreshToken: newRefreshToken,
    user,
  } = await refreshSessionService(refreshToken);

  setRefreshTokenCookie(res, newRefreshToken);

  return res.status(200).json({
    success: true,
    message: 'Sesi berhasil diperbarui',
    data: {
      accessToken,
      user,
    },
  });
});

export const registerController = asyncHandler(async (req, res) => {
  const validatedData = registerSchema.parse(req.body);
  const newUser = await registerService(validatedData);

  return res.status(201).json({
    success: true,
    message: 'User baru berhasil dibuat',
    data: newUser,
  });
});

export const switchRoleController = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { role } = switchRoleSchema.parse(req.body);

  const { accessToken, refreshToken, user } = await switchRoleService({
    userId,
    role,
  });

  setRefreshTokenCookie(res, refreshToken);

  return res.status(200).json({
    success: true,
    message: 'Role berhasil diubah',
    data: {
      accessToken,
      user,
    },
  });
});
