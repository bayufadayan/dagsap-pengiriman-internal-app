import { AppError } from '#shared/errors/app.error';

export const notFoundHandler = (req, res, next) => {
  next(new AppError('Endpoint tidak ditemukan', 404));
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Terjadi kesalahan pada server';
  let data = err.data ?? null;

  if (err.name === 'ZodError') {
    statusCode = 400;
    message = 'Validasi data gagal';
    data = err.issues.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
  } else if (err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 409;
    message = 'Data sudah terdaftar';
    data = err.errors.map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }

  if (process.env.NODE_ENV === 'development' || statusCode === 500) {
    console.error(`[${err.name || 'Error'}] ${message}`, err.stack);
  }

  return res.status(statusCode).json({
    success: false,
    message,
    data,
  });
};
