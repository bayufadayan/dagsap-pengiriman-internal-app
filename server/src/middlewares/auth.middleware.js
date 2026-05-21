/* eslint-disable no-unused-vars */
import jwt from 'jsonwebtoken';
import { AppError } from '#errors/app.error';

export const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Unauthorized - No token provided', 401);
    }

    const token = authHeader.split(' ')[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // attach user ke request
    req.user = decoded;

    next();
  } catch (error) {
    return next(new AppError('Unauthorized - Invalid token', 401));
  }
};
