import { Op } from 'sequelize';

import { ROLE } from '#constants/enums.constants';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';

const { UserRole, User } = db;

const USER_SAFE_ATTRIBUTES = [
    'id',
    'employee_id',
    'name',
    'email',
    'role',
    'phone',
    'position',
    'default_location_id',
    'is_active',
];

const USER_ROLE_INCLUDE = [
    {
        model: User,
        as: 'user',
        attributes: USER_SAFE_ATTRIBUTES,
    },
];

const VALID_ROLE_VALUES = Object.values(ROLE);

const normalizeRole = (role) => {
    if (!role || typeof role !== 'string') {
        throw new AppError('Role wajib diisi', 400);
    }

    const rawRole = role.trim();

    if (!rawRole) {
        throw new AppError('Role wajib diisi', 400);
    }

    const roleFromKey = ROLE[rawRole.toUpperCase()];
    const roleFromValue = rawRole.toLowerCase();

    if (roleFromKey) {
        return roleFromKey;
    }

    if (VALID_ROLE_VALUES.includes(roleFromValue)) {
        return roleFromValue;
    }

    throw new AppError('Role tidak valid', 400);
};

const resolveUserIdFromPayload = (payload = {}) => {
    return payload.user_id || payload.userId || null;
};

const buildPagination = ({ page = 1, limit = 20 } = {}) => {
    const parsedPage = Number(page);
    const parsedLimit = Number(limit);

    const finalPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const finalLimit =
        Number.isFinite(parsedLimit) && parsedLimit > 0 && parsedLimit <= 100 ? parsedLimit : 20;

    return {
        page: finalPage,
        limit: finalLimit,
        offset: (finalPage - 1) * finalLimit,
    };
};

const findUserByIdOrFail = async (userId) => {
    if (!userId) {
        throw new AppError('user_id wajib diisi', 400);
    }

    const user = await User.findByPk(userId, {
        attributes: USER_SAFE_ATTRIBUTES,
    });

    if (!user) {
        throw new AppError('User tidak ditemukan', 404);
    }

    return user;
};

const findUserRoleByIdOrFail = async (id) => {
    const userRole = await UserRole.findByPk(id, {
        include: USER_ROLE_INCLUDE,
    });

    if (!userRole) {
        throw new AppError('User role tidak ditemukan', 404);
    }

    return userRole;
};

const assertUserRoleNotDuplicate = async ({ userId, role, excludeId = null }) => {
    const where = {
        user_id: userId,
        role,
    };

    if (excludeId) {
        where.id = {
            [Op.ne]: excludeId,
        };
    }

    const existingUserRole = await UserRole.findOne({ where });

    if (existingUserRole) {
        throw new AppError('Role tersebut sudah terdaftar pada user ini', 409);
    }
};

const assertNotChangingDefaultRoleAssignment = async (userRole, actionLabel) => {
    const user = await User.findByPk(userRole.user_id, {
        attributes: ['id', 'role'],
    });

    if (user && user.role === userRole.role) {
        throw new AppError(
            `Tidak bisa ${actionLabel} role default user. Ubah default role user terlebih dahulu.`,
            400
        );
    }
};

export const createUserRoleService = async (payload) => {
    const userId = resolveUserIdFromPayload(payload);
    const role = normalizeRole(payload.role);

    await findUserByIdOrFail(userId);
    await assertUserRoleNotDuplicate({ userId, role });

    const userRole = await UserRole.create({
        user_id: userId,
        role,
    });

    return getUserRoleByIdService(userRole.id);
};

export const getAllUserRolesService = async (query = {}) => {
    const { page, limit, offset } = buildPagination(query);

    const where = {};

    const userId = query.user_id || query.userId;
    if (userId) {
        where.user_id = userId;
    }

    if (query.role) {
        where.role = normalizeRole(query.role);
    }

    const { rows, count } = await UserRole.findAndCountAll({
        where,
        include: USER_ROLE_INCLUDE,
        order: [['created_at', 'DESC']],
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

export const getUserRolesByUserIdService = async (userId) => {
    const user = await findUserByIdOrFail(userId);

    const roles = await UserRole.findAll({
        where: {
            user_id: userId,
        },
        order: [['created_at', 'ASC']],
    });

    return {
        user,
        roles,
    };
};

export const getUserRoleByIdService = async (id) => {
    return findUserRoleByIdOrFail(id);
};

export const updateUserRoleByIdService = async (id, payload) => {
    const userRole = await findUserRoleByIdOrFail(id);

    const nextUserId = resolveUserIdFromPayload(payload) || userRole.user_id;
    const nextRole = payload.role ? normalizeRole(payload.role) : userRole.role;

    const isChangingUser = nextUserId !== userRole.user_id;
    const isChangingRole = nextRole !== userRole.role;

    if (!isChangingUser && !isChangingRole) {
        return userRole;
    }

    if (isChangingUser || isChangingRole) {
        await assertNotChangingDefaultRoleAssignment(userRole, 'mengubah');
    }

    await findUserByIdOrFail(nextUserId);
    await assertUserRoleNotDuplicate({
        userId: nextUserId,
        role: nextRole,
        excludeId: id,
    });

    await userRole.update({
        user_id: nextUserId,
        role: nextRole,
    });

    return getUserRoleByIdService(id);
};

export const deleteUserRoleByIdService = async (id) => {
    const userRole = await findUserRoleByIdOrFail(id);

    await assertNotChangingDefaultRoleAssignment(userRole, 'menghapus');

    await userRole.destroy();

    return null;
};
