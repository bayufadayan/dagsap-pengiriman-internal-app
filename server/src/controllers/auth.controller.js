import { asyncHandler } from '#utils/asyncHandler';
import { loginSchema, registerSchema, changePasswordSchema } from '#validations/auth.validation';
import {
  loginService,
  registerService,
  refreshSessionService,
  changePasswordService,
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
