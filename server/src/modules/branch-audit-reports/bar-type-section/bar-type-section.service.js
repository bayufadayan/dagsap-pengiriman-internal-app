import sequelize from '#config/db.config';
import { AppError } from '#shared/errors/app.error';

import * as repository from './bar-type-section.repository.js';

export const getTypeSections = async (typeId) => {
  if (!(await repository.findBarTypeById(typeId))) {
    throw new AppError('Type BAR tidak ditemukan', 404);
  }
  return repository.findTypeSectionsByTypeId(typeId);
};

export const replaceTypeSections = (typeId, sections) =>
  sequelize.transaction(async (transaction) => {
    if (!(await repository.findBarTypeById(typeId, transaction))) {
      throw new AppError('Type BAR tidak ditemukan', 404);
    }
    const [sectionRows, roleRows] = await Promise.all([
      repository.findSectionsByIds(
        sections.map((item) => item.section_id),
        transaction
      ),
      repository.findRolesByIds(
        sections.map((item) => item.response_role_id).filter(Boolean),
        transaction
      ),
    ]);
    if (sectionRows.length !== sections.length) {
      throw new AppError('Satu atau lebih section BAR tidak ditemukan', 400);
    }
    if (roleRows.length !== new Set(sections.map((item) => item.response_role_id).filter(Boolean)).size) {
      throw new AppError('Satu atau lebih role PIC tidak ditemukan', 400);
    }
    const current = await repository.lockTypeSectionMappings({ type_id: typeId }, transaction);
    const preserved = sections.map((item) => ({ ...item,
      response_role_id: item.response_role_id === undefined
        ? current.find((row) => row.section_id === item.section_id)?.response_role_id ?? null
        : item.response_role_id,
    }));
    await repository.deleteTypeSections(typeId, transaction);
    await repository.createTypeSections(typeId, preserved, transaction);
    return repository.findTypeSectionsByTypeId(typeId, transaction);
  });

export const getSectionTypes = async (sectionId) => {
  if (!(await repository.findBarSectionById(sectionId))) {
    throw new AppError('Section BAR tidak ditemukan', 404);
  }
  return repository.findTypeSectionsBySectionId(sectionId);
};

export const replaceSectionTypes = (sectionId, types) =>
  sequelize.transaction(async (transaction) => {
    if (!(await repository.findBarSectionById(sectionId, transaction))) {
      throw new AppError('Section BAR tidak ditemukan', 404);
    }
    const [typeRows, roleRows] = await Promise.all([
      repository.findTypesByIds(
        types.map((item) => item.type_id),
        transaction
      ),
      repository.findRolesByIds(
        types.map((item) => item.response_role_id).filter(Boolean),
        transaction
      ),
    ]);
    if (typeRows.length !== types.length) {
      throw new AppError('Satu atau lebih type BAR tidak ditemukan', 400);
    }
    if (roleRows.length !== new Set(types.map((item) => item.response_role_id).filter(Boolean)).size) {
      throw new AppError('Satu atau lebih role PIC tidak ditemukan', 400);
    }
    const existingOrders = await repository.findOtherTypeSectionSortOrders(
      types.map((item) => item.type_id),
      sectionId,
      transaction
    );
    if (
      types.some((item) =>
        existingOrders.some(
          (existing) =>
            existing.type_id === item.type_id && existing.sort_order === item.sort_order
        )
      )
    ) {
      throw new AppError('Urutan section sudah digunakan pada salah satu type', 409);
    }
    const current = await repository.lockTypeSectionMappings({ section_id: sectionId }, transaction);
    const preserved = types.map((item) => ({ ...item,
      response_role_id: item.response_role_id === undefined
        ? current.find((row) => row.type_id === item.type_id)?.response_role_id ?? null
        : item.response_role_id,
    }));
    await repository.deleteSectionTypes(sectionId, transaction);
    await repository.createSectionTypes(sectionId, preserved, transaction);
    return repository.findTypeSectionsBySectionId(sectionId, transaction);
  });
