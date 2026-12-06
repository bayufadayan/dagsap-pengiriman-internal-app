import { col, fn, literal, Op, where } from 'sequelize';

import db from '#database/models/index';
import { ROLE, UPDATE_STATUS } from '#shared/constants/enum.constants';

const { Update } = db;
const createdByInclude = { association: 'createdBy', attributes: ['id', 'name'] };
const publicOrder = [
  ['publish_at', 'DESC'],
  ['id', 'DESC'],
];

export const getPublicUpdateWhere = (roles, now, locationId) => {
  const allowed = ['all', ...Object.values(ROLE).filter((role) => roles.includes(role))];
  return {
    status: UPDATE_STATUS.PUBLISHED,
    publish_at: { [Op.lte]: now },
    [Op.and]: locationId
      ? [
          {
            [Op.or]: [
              { target_location_ids: null },
              where(
                fn(
                  'JSON_CONTAINS',
                  col('Update.target_location_ids'),
                  JSON.stringify(locationId)
                ),
                1
              ),
            ],
          },
        ]
      : [literal('1 = 0')],
    [Op.or]: allowed.map((role) =>
      where(
        fn(
          'JSON_CONTAINS',
          col('Update.content'),
          JSON.stringify([role]),
          literal("'$.target_roles'")
        ),
        1
      )
    ),
  };
};

const addSearch = (filters, query) => {
  if (query.q) {
    filters[Op.and] ??= [];
    filters[Op.and].push({
      [Op.or]: ['Update.title', 'Update.version'].map((field) =>
        where(fn('LOWER', col(field)), { [Op.like]: `%${query.q.toLowerCase()}%` })
      ),
    });
  }
};

export const findPublicUpdates = (roles, query, now, locationId) => {
  const filters = getPublicUpdateWhere(roles, now, locationId);
  addSearch(filters, query);
  return Update.findAndCountAll({
    where: filters,
    order: publicOrder,
    limit: query.limit,
    offset: (query.page - 1) * query.limit,
  });
};

export const findLatestPublicUpdate = (roles, now, locationId) =>
  Update.findOne({
    where: getPublicUpdateWhere(roles, now, locationId),
    order: publicOrder,
  });

export const findPublicUpdateById = (id, roles, now, locationId) =>
  Update.findOne({ where: { ...getPublicUpdateWhere(roles, now, locationId), id } });

export const findAdminUpdates = (query, now) => {
  const filters = {};
  if (query.base_version) filters.base_version = query.base_version;
  if (query.status === 'scheduled') {
    filters.status = UPDATE_STATUS.PUBLISHED;
    filters.publish_at = { [Op.gt]: now };
  } else if (query.status === UPDATE_STATUS.PUBLISHED) {
    filters.status = UPDATE_STATUS.PUBLISHED;
    filters.publish_at = { [Op.lte]: now };
  } else if (query.status) filters.status = query.status;
  addSearch(filters, query);
  return Update.findAndCountAll({
    where: filters,
    include: [createdByInclude],
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
    limit: query.limit,
    offset: (query.page - 1) * query.limit,
  });
};

export const findBaseVersions = () =>
  Update.findAll({
    attributes: [
      'base_version',
      [fn('MAX', col('release_number')), 'latest_release_number'],
    ],
    group: ['base_version'],
    order: [['base_version', 'DESC']],
    raw: true,
  });

export const findAdminUpdateById = (id, transaction) =>
  Update.findByPk(id, {
    include: [createdByInclude],
    transaction,
    ...(transaction ? { lock: transaction.LOCK.UPDATE } : {}),
  });

export const findLastReleaseForUpdate = (baseVersion, transaction) =>
  Update.findOne({
    where: { base_version: baseVersion },
    attributes: ['id', 'release_number'],
    order: [['release_number', 'DESC']],
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

export const createUpdate = (values, transaction) => Update.create(values, { transaction });
export const saveUpdate = (update, values, transaction) =>
  update.update(values, { transaction });
export const deleteUpdate = (update, transaction) => update.destroy({ transaction });
