import db from '#database/models/index';
import { Op } from 'sequelize';

const { User } = db;

export const findByIdentifier = async (identifier) => {
  const user = await User.findOne({
    where: {
      [Op.or]: [{ email: identifier }, { employee_id: identifier }],
    },
  });

  return user;
};

export const findById = async (id) => {
  const user = await User.findByPk(id);

  return user;
};
