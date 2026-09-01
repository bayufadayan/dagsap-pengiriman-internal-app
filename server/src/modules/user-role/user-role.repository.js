import db from '#database/models/index';

const { UserRole } = db;

export const findRolesByUserId = async (userId) => {
  const roles = await UserRole.findAll({
    where: { user_id: userId },
    order: [['created_at', 'ASC']],
  });

  return roles;
};
