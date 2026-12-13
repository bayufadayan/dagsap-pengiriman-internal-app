import bcrypt from 'bcryptjs';
import crypto from 'crypto';

import sequelize from '#config/db.config';
import { recordAdminAction } from '#modules/admin/admin-audit.service';
import * as userRepository from '#modules/user/user.repository';
import * as userRoleRepository from '#modules/user-role/user-role.repository';
import { ROLE } from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';
import { verifyRefreshToken } from '#shared/utils/jwt';
import { sendMail } from '#shared/utils/send-mail';

import { buildAuthSession, buildUserInfo, getUserRolesAndLocation } from './auth.helper.js';

export const loginService = async ({ identifier, password }) => {
  const user = await userRepository.findByIdentifier(identifier);

  if (!user) {
    throw new AppError('NIK Karyawan atau password salah', 401);
  }

  const isPasswordMatch = await bcrypt.compare(password, user.password);
  if (!isPasswordMatch) {
    throw new AppError('NIK Karyawan atau password salah', 401);
  }

  if (!user.is_active) {
    throw new AppError('Akun tidak aktif', 403);
  }

  const { roles, location, driverAccess, apps } = await getUserRolesAndLocation(user);
  const userInfo = buildUserInfo(user, {
    roles,
    location,
    activeRole: user.role,
    driverAccess,
    apps,
  });

  return buildAuthSession(userInfo);
};

export const refreshSessionService = async ({ token }) => {
  let decoded;

  if (!token) {
    throw new AppError('Refresh token wajib disertakan', 400);
  }

  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw new AppError(
      'Refresh token tidak valid atau sudah kadaluarsa, silakan login ulang',
      401
    );
  }

  const user = await userRepository.findById(decoded.id);

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }
  if (!user.is_active) {
    throw new AppError('Akun tidak aktif', 403);
  }

  const { roles, location, driverAccess, apps } = await getUserRolesAndLocation(user);
  const activeRole = roles.includes(decoded.role) ? decoded.role : user.role;
  const userInfo = buildUserInfo(user, { roles, location, activeRole, driverAccess, apps });

  return buildAuthSession(userInfo);
};

export const registerService = async ({
  employeeId,
  name,
  email,
  password,
  role,
  primaryRole,
  roles,
  phone,
  position,
  defaultLocationId,
  actorUserId,
}) => {
  if (email) {
    const existingEmail = await userRepository.findByIdentifier(email);
    if (existingEmail) {
      throw new AppError('Email sudah terdaftar', 409);
    }
  }

  const existingEmployeeId = await userRepository.findByIdentifier(employeeId);
  if (existingEmployeeId) {
    throw new AppError('NIK Karyawan sudah terdaftar', 409);
  }

  if (role && primaryRole && role !== primaryRole) {
    throw new AppError('role dan primary_role harus sama', 400);
  }
  if (roles && !role && !primaryRole) {
    throw new AppError('primary_role wajib diisi jika roles dikirim', 400);
  }

  const defaultRole = primaryRole || role || ROLE.USER;
  const assignedRoles = roles || [defaultRole];
  if (!assignedRoles.includes(defaultRole)) {
    throw new AppError('roles harus memuat primary_role', 400);
  }

  const uniqueRoles = [];

  for (const assignedRole of assignedRoles) {
    if (!uniqueRoles.includes(assignedRole)) {
      uniqueRoles.push(assignedRole);
    }
  }
  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await sequelize.transaction(async (transaction) => {
    const createdUser = await userRepository.create({
      employeeId,
      name,
      email,
      hashedPassword,
      phone,
      defaultRole,
      position,
      defaultLocationId,
      transaction,
    });

    for (const assignedRole of uniqueRoles) {
      await userRoleRepository.create({
        userId: createdUser.id,
        role: assignedRole,
        transaction,
      });
    }

    await recordAdminAction({
      actorUserId,
      action: 'user.create',
      entityType: 'user',
      entityId: createdUser.id,
      afterData: { ...createdUser.toJSON(), roles: uniqueRoles },
      transaction,
    });

    return createdUser;
  });

  const {
    roles: savedRoles,
    location,
    driverAccess,
    apps,
  } = await getUserRolesAndLocation(newUser);

  return buildUserInfo(newUser, {
    roles: savedRoles,
    location,
    activeRole: newUser.role,
    driverAccess,
    apps,
  });
};

export const switchRoleService = async ({ userId, role }) => {
  const requestedRole = role.trim().toLowerCase();

  const user = await userRepository.findById(userId);
  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }
  if (!user.is_active) {
    throw new AppError('Akun tidak aktif', 403);
  }

  const { roles, location, driverAccess, apps } = await getUserRolesAndLocation(user);
  if (!roles.includes(requestedRole)) {
    throw new AppError('Role tidak tersedia untuk akun ini', 403);
  }

  const userInfo = buildUserInfo(user, {
    roles,
    location,
    activeRole: requestedRole,
    driverAccess,
    apps,
  });

  return buildAuthSession(userInfo);
};

export const changePasswordService = async ({ userId, oldPassword, newPassword }) => {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
  if (!isPasswordValid) {
    throw new AppError('Password lama tidak sesuai', 401);
  }

  const hashedNewPassword = await bcrypt.hash(newPassword, 10);
  const isUpdateSuccess = await userRepository.updatePassword(userId, hashedNewPassword);

  return isUpdateSuccess;
};

export const forgotPasswordService = async ({ email }) => {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw new AppError('Email tidak ditemukan', 404);
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  const tokenExpires = new Date(Date.now() + 15 * 60 * 1000);

  await userRepository.updateResetTokenById(user.id, resetToken, tokenExpires);

  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
  const message = `
    <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #333;">
      <h2>Halo ${user.name},</h2>
      <p>Kamu baru saja meminta instruksi untuk mereset password akunmu.</p>
      <p>Silakan klik tombol di bawah ini untuk membuat password baru:</p>
      <a href="${resetUrl}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
      <p style="margin-top: 20px;">Link ini hanya berlaku selama <strong>15 menit</strong>.</p>
      <p>Jika kamu tidak pernah meminta reset password, abaikan saja email ini. Akunmu tetap aman.</p>
    </div>
  `;

  await sendMail({
    email: user.email,
    subject: 'Reset Password - Sistem Pengiriman Internal Dagsap',
    message: message,
  });

  return true;
};

export const resetPasswordService = async ({ token, newPassword }) => {
  const user = await userRepository.findByResetToken(token);
  if (!user) {
    throw new AppError('Token tidak valid atau sudah kedaluwarsa', 400);
  }

  const newHashedPassword = await bcrypt.hash(newPassword, 10);
  const isResetSuccess = await userRepository.updatePasswordAndClearResetToken(
    user.id,
    newHashedPassword
  );

  if (!isResetSuccess) {
    throw new AppError('Gagal memperbarui password', 500);
  }

  return true;
};

export const logoutService = async () => {
  return true;
};
