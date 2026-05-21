import { asyncHandler } from '#utils/asyncHandler';
import { loginSchema, registerSchema } from '#validations/auth.validation';
import { loginService, registerService } from '#services/auth.service';

export const login = asyncHandler(async (req, res) => {
  const validatedData = loginSchema.parse(req.body);

  const result = await loginService(validatedData);

  return res.status(200).json({
    success: true,
    message: 'Login successful',
    data: result,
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
