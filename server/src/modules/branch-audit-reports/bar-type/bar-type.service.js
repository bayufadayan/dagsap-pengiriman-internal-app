import sequelize from '#config/db.config';
import { AppError } from '#shared/errors/app.error';

import * as repository from './bar-type.repository.js';

export const listBarTypes = () => repository.findAllBarTypes();

export const getBarType = async (id) => {
  const item = await repository.findBarTypeById(id);
  if (!item) throw new AppError('Type BAR tidak ditemukan', 404);
  return item;
};

export const createBarType = async (data) => {
  if (await repository.findBarTypeByCode(data.code)) {
    throw new AppError('Code type BAR sudah digunakan', 409);
  }
  return repository.createBarType(data);
};

export const patchBarType = async (id, data) => {
  const item = await repository.findBarTypeById(id);
  if (!item) throw new AppError('Type BAR tidak ditemukan', 404);
  if (data.code && (await repository.findBarTypeByCode(data.code, id))) {
    throw new AppError('Code type BAR sudah digunakan', 409);
  }
  return repository.updateBarType(item, data);
};

export const deleteBarType = (id) =>
  sequelize.transaction(async (transaction) => {
    const item = await repository.findBarTypeById(id, transaction);
    if (!item) throw new AppError('Type BAR tidak ditemukan', 404);
    if (await repository.countBarTypeSections(id, transaction)) {
      throw new AppError('Type BAR masih memiliki mapping section', 409);
    }
    await repository.deleteBarType(item, transaction);
  });
