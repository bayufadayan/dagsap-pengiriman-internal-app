import { asyncHandler } from '#shared/utils/async-handler';

import { setRefreshTokenCookie } from './auth.helper.js';
import {
  changePasswordService,
  forgotPasswordService,
  loginService,
  logoutService,
  refreshSessionService,
  registerService,
  resetPasswordService,
  switchRoleService,
} from './auth.service.js';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  switchRoleSchema,
} from './auth.validation.js';

export const loginController = asyncHandler(async (req, res) => {
  const { identifier, password } = loginSchema.parse(req.body);
  const { accessToken, refreshToken, user } = await loginService({
    identifier,
    password,
  });

  setRefreshTokenCookie(res, refreshToken);

  return res.status(200).json({
    success: true,
    message: 'Login berhasil',
    data: {
      access_token: accessToken,
      user: user,
    },
  });
});

export const refreshSessionController = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refresh_token;
  const {
    accessToken,
    refreshToken: newRefreshToken,
    user,
  } = await refreshSessionService({ token: refreshToken });

  setRefreshTokenCookie(res, newRefreshToken);

  return res.status(200).json({
    success: true,
    message: 'Sesi berhasil diperbarui',
    data: {
      access_token: accessToken,
      user: user,
    },
  });
});

export const registerController = asyncHandler(async (req, res) => {
  const {
    employee_id: employeeId,
    name,
    email,
    password,
    role,
    primary_role: primaryRole,
    roles,
    phone,
    position,
    default_location_id: defaultLocationId,
  } = registerSchema.parse(req.body);

  const newUser = await registerService({
    employeeId,
    name,
    email,
    password,
    role,
    primaryRole,
    roles,
    phone,
    position,
    defaultLocationId,
    actorUserId: req.user.id,
  });

  return res.status(201).json({
    success: true,
    message: 'Pengguna baru berhasil dibuat',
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
      access_token: accessToken,
      user: user,
    },
  });
});

export const changePasswordController = asyncHandler(async (req, res) => {
  const { old_password: oldPassword, new_password: newPassword } =
    changePasswordSchema.parse(req.body);
  const userId = req.user.id;

  await changePasswordService({
    userId,
    oldPassword,
    newPassword,
  });

  return res.status(200).json({
    success: true,
    message: 'Password berhasil diubah',
    data: null,
  });
});

export const forgotPasswordController = asyncHandler(async (req, res) => {
  const { email } = forgotPasswordSchema.parse(req.body);

  await forgotPasswordService({ email });

  return res.status(200).json({
    success: true,
    message:
      'Instruksi reset kata sandi telah dikirim ke email Anda. Silakan periksa juga folder spam jika email belum terlihat.',
    data: null,
  });
});

export const resetPasswordController = asyncHandler(async (req, res) => {
  const { token, new_password: newPassword } = resetPasswordSchema.parse(req.body);

  await resetPasswordService({ token, newPassword });

  return res.status(200).json({
    success: true,
    message: 'Password berhasil direset. Silakan login kembali',
    data: null,
  });
});

export const logoutController = asyncHandler(async (req, res) => {
  await logoutService();

  res.clearCookie('refresh_token', {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
  });

  return res.status(200).json({
    success: true,
    message: 'Berhasil logout',
    data: null,
  });
});

