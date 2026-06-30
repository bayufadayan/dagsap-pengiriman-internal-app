import { asyncHandler } from '#utils/asyncHandler';
import {
    createUserRoleService,
    getAllUserRolesService,
    getUserRolesByUserIdService,
    getUserRoleByIdService,
    updateUserRoleByIdService,
    deleteUserRoleByIdService,
} from '#services/user-role.service';

export const createUserRole = asyncHandler(async (req, res) => {
    const userRole = await createUserRoleService(req.body);

    return res.status(201).json({
        success: true,
        message: 'User role berhasil dibuat',
        data: userRole,
    });
});

export const getAllUserRoles = asyncHandler(async (req, res) => {
    const result = await getAllUserRolesService(req.query);

    return res.status(200).json({
        success: true,
        message: 'Daftar user role berhasil diambil',
        data: result,
    });
});

export const getUserRolesByUserId = asyncHandler(async (req, res) => {
    const { userId } = req.params;

    const result = await getUserRolesByUserIdService(userId);

    return res.status(200).json({
        success: true,
        message: 'Daftar role berdasarkan user berhasil diambil',
        data: result,
    });
});

export const getUserRoleById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const userRole = await getUserRoleByIdService(id);

    return res.status(200).json({
        success: true,
        message: 'Detail user role berhasil diambil',
        data: userRole,
    });
});

export const updateUserRoleById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const userRole = await updateUserRoleByIdService(id, req.body);

    return res.status(200).json({
        success: true,
        message: 'User role berhasil diperbarui',
        data: userRole,
    });
});

export const deleteUserRoleById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    await deleteUserRoleByIdService(id);

    return res.status(200).json({
        success: true,
        message: 'User role berhasil dihapus',
        data: null,
    });
});
