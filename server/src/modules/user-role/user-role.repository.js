import db from '#database/models/index';

const { UserRole } = db;

export const findByUserId = async (userId) => {
  const roles = await UserRole.findAll({
    where: { user_id: userId },
    order: [['created_at', 'ASC']],
  });

  return roles;
};

export const create = async ({ userId, role, transaction }) => {
  const userRole = await UserRole.create(
    {
      user_id: userId,
      role: role,
    },
    { transaction: transaction }
  );

  return userRole;
};

export const deleteByUserId = async (userId, transaction) => {
  await UserRole.destroy({
    where: { user_id: userId },
    transaction: transaction,
  });
};
