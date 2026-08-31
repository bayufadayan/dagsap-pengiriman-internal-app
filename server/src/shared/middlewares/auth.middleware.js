import jwt from 'jsonwebtoken';
import { AppError } from '#shared/errors/app.error';

export const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Unauthorized - No token provided', 401));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;

    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('Unauthorized - Token has expired', 401));
    }
    return next(new AppError('Unauthorized - Invalid token', 401));
  }
};

export const authorize = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Unauthorized - User context not found', 401));
    }

    const userRole = req.user.role;
    const isAllowed = allowedRoles.includes(userRole);

    if (!isAllowed) {
      return next(new AppError('Forbidden - You do not have access to this resource', 402));
    }

    return next();
  };
};
