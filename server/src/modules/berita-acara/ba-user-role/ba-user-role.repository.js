import db from '#database/models/index';

export const findByUserId = async (userId) => {
  return db.BaUserRole.findAll({
    attributes: ['role'],
    where: { user_id: userId },
  });
};

export const findAllBaUserRoles = async () => {
  return db.BaUserRole.findAll({
    include: [
      { association: 'user', attributes: ['id', 'name', 'employee_id', 'is_active'] },
    ],
    order: [['id', 'ASC']],
  });
};

export const findBaUserRoleById = async (id, transaction) => {
  const options = transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {};
  return db.BaUserRole.findByPk(id, options);
};

export const findBaUserRoleByUserIdAndRole = async (userId, role, transaction) => {
  return db.BaUserRole.findOne({
    where: { user_id: userId, role },
    ...(transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {}),
  });
};

export const findBaUserRolesByUserId = async (userId, transaction) => {
  return db.BaUserRole.findAll({
    where: { user_id: userId },
    ...(transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {}),
  });
};

export const findBaPicAssignmentByUserIdAndRole = async (userId, role, transaction) => {
  return db.BaPicMappingStep.findOne({
    where: { user_id: userId },
    include: [{ association: 'flowStep', where: { role }, required: true }],
    transaction,
  });
};

export const findUserById = async (id, transaction) => {
  const options = transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {};
  return db.User.findByPk(id, options);
};

export const createBaUserRole = async (data, transaction) => {
  return db.BaUserRole.create(data, { transaction });
};

export const deleteBaUserRole = async (item, transaction) => {
  return item.destroy({ transaction });
};
