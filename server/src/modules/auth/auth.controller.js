import { asyncHandler } from '#shared/utils/async-handler';
import { loginService } from './auth.service.js';
import { loginSchema } from './auth.validation.js';

export const loginController = asyncHandler(async (req, res) => {
  const validatedData = loginSchema.parse(req.body);
  const { accessToken, refreshToken, user } = await loginService(validatedData);

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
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
