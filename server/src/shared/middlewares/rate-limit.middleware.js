import rateLimit from 'express-rate-limit';

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: true,
  message: {
    success: false,
    message: 'Terlalu banyak percobaan login, silakan coba lagi nanti.',
    data: null,
  },
});
