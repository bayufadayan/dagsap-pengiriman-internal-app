import sequelize from '#config/db.config';

import { auditBaAdminAction, requireItem, toPlain } from '../ba-admin.helper.js';
import * as repository from './ba-type.repository.js';

export const listBaTypes = () => repository.findAllBaTypes();

export const getBaType = async (id) => {
  return requireItem(await repository.findBaTypeById(id), 'Type BA');
};

export const createBaType = (actor, data) =>
  sequelize.transaction(async (transaction) => {
    const item = await repository.createBaType(data, transaction);
    await auditBaAdminAction(actor, 'type.create', 'ba_type', item, null, transaction);
    return item;
  });

export const patchBaType = (actor, id, data) =>
  sequelize.transaction(async (transaction) => {
    const item = requireItem(await repository.findBaTypeById(id, transaction), 'Type BA');
    const before = toPlain(item);
    await repository.updateBaType(item, data, transaction);
    await auditBaAdminAction(actor, 'type.update', 'ba_type', item, before, transaction);
    return item;
  });
