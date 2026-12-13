import db from '#database/models/index';

export const findByUserId = async (userId) => {
  return db.BaUserRole.findAll({
    attributes: ['role'],
    where: { user_id: userId },
  });
};
