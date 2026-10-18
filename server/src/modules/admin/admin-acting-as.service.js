import * as userRepository from '#modules/user/user.repository';
import * as userRoleRepository from '#modules/user-role/user-role.repository';
import { ROLE } from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';

// Dipakai oleh operasi admin pada fase berikutnya; identitas JWT asli tidak diubah.
export const resolveAdminActingUser = async (authUser, onBehalfOfUserId, allowedRoles = []) => {
  if (!authUser?.roles?.includes(ROLE.SUPER_ADMIN)) {
    throw new AppError('Akses ditolak', 403);
  }

  if (!onBehalfOfUserId) {
    if (allowedRoles.length > 0 && !allowedRoles.some((role) => authUser.roles.includes(role))) {
      throw new AppError('Pilih user dengan role yang diperlukan untuk tindakan ini', 400);
    }

    return {
      actorUserId: authUser.id,
      onBehalfOfUserId: null,
      actingUser: authUser,
    };
  }

  const user = await userRepository.findById(onBehalfOfUserId);

  if (!user || !user.is_active) {
    throw new AppError('User yang diwakili tidak ditemukan atau tidak aktif', 404);
  }

  const userRoles = await userRoleRepository.findByUserId(user.id);
  const roles = [user.role];

  for (const userRole of userRoles) {
    if (!roles.includes(userRole.role)) roles.push(userRole.role);
  }

  if (allowedRoles.length > 0 && !allowedRoles.some((role) => roles.includes(role))) {
    throw new AppError('User yang diwakili tidak mempunyai role yang diperlukan', 400);
  }

  return {
    actorUserId: authUser.id,
    onBehalfOfUserId: user.id,
    actingUser: {
      id: user.id,
      role: user.role,
      primary_role: user.role,
      roles,
      default_location_id: user.default_location_id,
    },
  };
};
