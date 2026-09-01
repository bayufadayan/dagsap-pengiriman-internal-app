import db from '#database/models/index';

const { UserRole } = db;

export const findByUserId = async (userId) => {
  const roles = await UserRole.findAll({
    where: { user_id: userId },
    order: [['created_at', 'ASC']],
  });

  return roles;
};

export const create = async ({ userId, role }) => {
  const roles = await UserRole.create({
    user_id: userId,
    role: role,
  });

  return roles;
};
