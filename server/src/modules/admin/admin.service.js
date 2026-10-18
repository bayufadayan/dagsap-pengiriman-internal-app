import * as adminRepository from './admin.repository.js';
import { AppError } from '#shared/errors/app.error';

export const getAdminAuditLogsService = async (filters) => {
  const { rows, count } = await adminRepository.findAuditLogs(filters);

  return {
    rows,
    pagination: {
      page: filters.page,
      limit: filters.limit,
      totalData: count,
      totalPage: Math.ceil(count / filters.limit),
    },
  };
};

export const getAdminAuditLogByIdService = async (id) => {
  const log = await adminRepository.findAuditLogById(id);

  if (!log) {
    throw new AppError('Catatan aktivitas admin tidak ditemukan', 404);
  }

  return log;
};
