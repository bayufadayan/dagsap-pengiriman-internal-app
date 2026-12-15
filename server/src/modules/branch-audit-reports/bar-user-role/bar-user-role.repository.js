import db from '#database/models/index';

export const findByUserId = async (userId) => {
  return db.BarUserRole.findAll({
    attributes: ['bar_role_id'],
    where: { user_id: userId },
    include: [{ association: 'role', attributes: ['code'], required: true }],
  });
};
