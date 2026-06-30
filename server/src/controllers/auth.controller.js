import { asyncHandler } from '#utils/asyncHandler';
import {
  loginSchema,
  registerSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '#validations/auth.validation';
import {
  loginService,
  registerService,
  refreshSessionService,
  changePasswordService,
  forgotPasswordService,
  resetPasswordService,
  logoutService,
  switchRoleService,
} from '#services/auth.service';

export const login = asyncHandler(async (req, res) => {
  const validatedData = loginSchema.parse(req.body);
  const { accessToken, refreshToken, user } = await loginService(validatedData);

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      accessToken,
      user,
    },
  });
});

export const refreshSession = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  const { accessToken } = await refreshSessionService(refreshToken);

  return res.status(200).json({
    success: true,
    message: 'Token refreshed successfully',
    data: {
      accessToken,
    },
  });
});

export const register = asyncHandler(async (req, res) => {
  const validatedData = registerSchema.parse(req.body);
  const result = await registerService(validatedData);

  return res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: result,
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const validatedData = changePasswordSchema.parse(req.body);
  const userId = req.user.id;

  await changePasswordService(userId, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Password berhasil diubah',
    data: null,
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const validatedData = forgotPasswordSchema.parse(req.body);

  await forgotPasswordService(validatedData);

  return res.status(200).json({
    success: true,
    message: 'Instruksi reset password telah dikirim ke email Anda',
    data: null,
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const validatedData = resetPasswordSchema.parse(req.body);

  await resetPasswordService(validatedData);

  return res.status(200).json({
    success: true,
    message: 'Password berhasil direset. Silakan login kembali',
    data: null,
  });
});

export const logout = asyncHandler(async (req, res) => {
  await logoutService();

  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });

  return res.status(200).json({
    success: true,
    message: 'Logout berhasil',
    data: null,
  });
});

export const switchRole = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { role } = req.body;

  const { accessToken, refreshToken, user } = await switchRoleService(userId, role);

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.status(200).json({
    success: true,
    message: 'Role berhasil diubah',
    data: {
      accessToken,
      user,
    },
  });
});