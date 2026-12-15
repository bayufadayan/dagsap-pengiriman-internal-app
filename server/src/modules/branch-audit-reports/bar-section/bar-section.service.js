import sequelize from '#config/db.config';
import { AppError } from '#shared/errors/app.error';

import * as repository from './bar-section.repository.js';

export const listBarSections = () => repository.findAllBarSections();

export const getBarSection = async (id) => {
  const item = await repository.findBarSectionById(id);
  if (!item) throw new AppError('Section BAR tidak ditemukan', 404);
  return item;
};

export const createBarSection = (data) => repository.createBarSection(data);

export const patchBarSection = async (id, data) => {
  const item = await repository.findBarSectionById(id);
  if (!item) throw new AppError('Section BAR tidak ditemukan', 404);
  return repository.updateBarSection(item, data);
};

export const deleteBarSection = (id) =>
  sequelize.transaction(async (transaction) => {
    const item = await repository.findBarSectionById(id, transaction);
    if (!item) throw new AppError('Section BAR tidak ditemukan', 404);
    if (await repository.countBarSectionTypeSections(id, transaction)) {
      throw new AppError('Section BAR masih digunakan oleh type', 409);
    }
    await repository.deleteBarSection(item, transaction);
  });
