import * as userRepository from '#modules/user/user.repository';
import { AppError } from '#shared/errors/app.error';

export const getUsersService = async ({ page, limit, ...filters }) => {
  const offset = (page - 1) * limit;

  const { rows, count } = await userRepository.findAndCount({
    ...filters,
    limit,
    offset,
  });

  return {
    rows,
    pagination: {
      page,
      limit,
      totalData: count,
      totalPage: Math.ceil(count / limit),
    },
  };
};

export const getUserByIdService = async (id) => {
  const user = await userRepository.findDetailById(id);

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  return user;
};
