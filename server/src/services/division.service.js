import { Op } from 'sequelize';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';

const { Division, Position } = db;

const divisionAttributes = ['id', 'name', 'code', 'is_active', 'createdAt', 'updatedAt'];

const buildDivisionSearchWhere = (q = '') => {
  const keyword = q.trim();

  if (!keyword) return {};

  return {
    [Op.or]: [{ name: { [Op.like]: `%${keyword}%` } }, { code: { [Op.like]: `%${keyword}%` } }],
  };
};

export const searchDivisionsService = async (searchQuery) => {
  const divisions = await Division.findAll({
    where: {
      is_active: true,
      ...buildDivisionSearchWhere(searchQuery),
    },
    attributes: ['id', 'name', 'code'],
    order: [['name', 'ASC']],
    limit: 10,
  });

  return divisions;
};

export const getAllDivisionsService = async ({ q, is_active, page, limit }) => {
  const offset = (page - 1) * limit;

  const where = {
    ...buildDivisionSearchWhere(q),
  };

  if (typeof is_active === 'boolean') {
    where.is_active = is_active;
  }

  const { rows, count } = await Division.findAndCountAll({
    where,
    attributes: divisionAttributes,
    include: [
      {
        model: Position,
        as: 'positions',
        attributes: ['id', 'name', 'code', 'level', 'is_active'],
        required: false,
      },
    ],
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

export const getDivisionByIdService = async (id) => {
  const division = await Division.findByPk(id, {
    attributes: divisionAttributes,
    include: [
      {
        model: Position,
        as: 'positions',
        attributes: ['id', 'name', 'code', 'level', 'is_active'],
        required: false,
      },
    ],
  });

  if (!division) {
    throw new AppError('Divisi tidak ditemukan', 404);
  }

  return division;
};

export const createDivisionService = async (payload) => {
  const existingDivision = await Division.findOne({
    where: { code: payload.code },
  });

  if (existingDivision) {
    throw new AppError('Kode divisi sudah digunakan', 409);
  }

  const division = await Division.create(payload);

  return division;
};

export const updateDivisionService = async (id, payload) => {
  const division = await Division.findByPk(id);

  if (!division) {
    throw new AppError('Divisi tidak ditemukan', 404);
  }

  if (payload.code && payload.code !== division.code) {
    const existingDivision = await Division.findOne({
      where: {
        code: payload.code,
        id: { [Op.ne]: id },
      },
    });

    if (existingDivision) {
      throw new AppError('Kode divisi sudah digunakan', 409);
    }
  }

  await division.update(payload);

  return division;
};

export const deleteDivisionService = async (id) => {
  const division = await Division.findByPk(id);

  if (!division) {
    throw new AppError('Divisi tidak ditemukan', 404);
  }

  await division.update({ is_active: false });

  return null;
};
