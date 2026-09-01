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

export const create = async ({
  employee_id,
  name,
  email,
  hashedPassword,
  phone,
  defaultRole,
  position,
  default_location_id,
}) => {
  const user = await User.create({
    employee_id: employee_id,
    name: name,
    email: email,
    password: hashedPassword,
    phone: phone,
    role: defaultRole,
    position: position,
    default_location_id: default_location_id,
  });

  return user;
};
