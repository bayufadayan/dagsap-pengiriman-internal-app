import { col, fn, Op, where } from 'sequelize';
import z from 'zod';

export const historyQueryShape = {
  q: z.string().trim().max(120).optional().default(''),
  date_from: z.iso.date().optional(),
  date_to: z.iso.date().optional(),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
};

export const historyPageSchema = z.coerce
  .number()
  .int()
  .min(1)
  .max(1000000)
  .optional()
  .default(1);

export const validateHistoryDateRange = (query) =>
  !query.date_from || !query.date_to || query.date_from <= query.date_to;

export const historyDateRangeError = {
  message: 'Tanggal awal tidak boleh melebihi tanggal akhir',
  path: ['date_to'],
};

export const getHistoryDateRange = ({ date_from, date_to }) => {
  const range = {};
  if (date_from) range[Op.gte] = new Date(`${date_from}T00:00:00+07:00`);
  if (date_to) {
    const start = new Date(`${date_to}T00:00:00+07:00`);
    range[Op.lt] = new Date(start.getTime() + 86400000);
  }
  return range;
};

export const getHistorySearch = (fields, q) => ({
  [Op.or]: fields.map((field) =>
    where(fn('LOWER', col(field)), { [Op.like]: `%${q.toLowerCase()}%` })
  ),
});

export const getHistoryPagination = (page, limit, count) => ({
  page,
  limit,
  totalData: count,
  totalPage: Math.ceil(count / limit),
});
