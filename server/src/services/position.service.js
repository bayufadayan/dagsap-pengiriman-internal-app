import { Op } from 'sequelize';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';

const { Position, Division } = db;

const positionAttributes = [
  'id',
  'name',
  'code',
  'level',
  'division_id',
  'is_active',
  'createdAt',
  'updatedAt',
];

const divisionInclude = {
  model: Division,
  as: 'division',
  attributes: ['id', 'name', 'code', 'is_active'],
};

const buildPositionSearchWhere = (q = '') => {
  const keyword = q.trim();

  if (!keyword) return {};

  return {
    [Op.or]: [{ name: { [Op.like]: `%${keyword}%` } }, { code: { [Op.like]: `%${keyword}%` } }],
  };
};

const ensureDivisionExists = async (divisionId) => {
  const division = await Division.findByPk(divisionId);

  if (!division) {
    throw new AppError('Divisi tidak ditemukan', 404);
  }

  if (!division.is_active) {
    throw new AppError('Divisi sudah tidak aktif', 400);
  }

  return division;
};

export const searchPositionsService = async ({ q, division_id }) => {
  const where = {
    is_active: true,
    ...buildPositionSearchWhere(q),
  };

  if (division_id) {
    where.division_id = division_id;
  }

  const positions = await Position.findAll({
    where,
    attributes: ['id', 'name', 'code', 'level', 'division_id'],
    include: [divisionInclude],
    order: [['name', 'ASC']],
    limit: 10,
  });

  return positions;
};

export const getAllPositionsService = async ({ q, division_id, is_active, page, limit }) => {
  const offset = (page - 1) * limit;

  const where = {
    ...buildPositionSearchWhere(q),
  };

  if (division_id) {
    where.division_id = division_id;
  }

  if (typeof is_active === 'boolean') {
    where.is_active = is_active;
  }

  const { rows, count } = await Position.findAndCountAll({
    where,
    attributes: positionAttributes,
    include: [divisionInclude],
    distinct: true,
    order: [['createdAt', 'DESC']],
    limit,
    offset,
  });

  return {
    rows,
    pagination: {
      page,
      limit,
      totalData: count,
      totalPage: Math.ceil(count / limit),
    },
  };
};

export const getPositionByIdService = async (id) => {
  const position = await Position.findByPk(id, {
    attributes: positionAttributes,
    include: [divisionInclude],
  });

  if (!position) {
    throw new AppError('Posisi tidak ditemukan', 404);
  }

  return position;
};

export const createPositionService = async (payload) => {
  await ensureDivisionExists(payload.division_id);

  const existingPosition = await Position.findOne({
    where: { code: payload.code },
  });

  if (existingPosition) {
    throw new AppError('Kode posisi sudah digunakan', 409);
  }

  const position = await Position.create(payload);

  return getPositionByIdService(position.id);
};

export const updatePositionService = async (id, payload) => {
  const position = await Position.findByPk(id);

  if (!position) {
    throw new AppError('Posisi tidak ditemukan', 404);
  }

  if (payload.division_id) {
    await ensureDivisionExists(payload.division_id);
  }

  if (payload.code && payload.code !== position.code) {
    const existingPosition = await Position.findOne({
      where: {
        code: payload.code,
        id: { [Op.ne]: id },
      },
    });

    if (existingPosition) {
      throw new AppError('Kode posisi sudah digunakan', 409);
    }
  }

  await position.update(payload);

  return getPositionByIdService(id);
};

export const deletePositionService = async (id) => {
  const position = await Position.findByPk(id);

  if (!position) {
    throw new AppError('Posisi tidak ditemukan', 404);
  }

  await position.update({ is_active: false });

  return null;
};
