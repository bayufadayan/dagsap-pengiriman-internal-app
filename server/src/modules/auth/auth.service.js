import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { AppError } from '#shared/errors/app.error';
import { verifyRefreshToken } from '#shared/utils/jwt';
import { sendMail } from '#shared/utils/sendMail';
import * as userRoleRepository from '#modules/user-role/user-role.repository';
import * as userRepository from '#modules/user/user.repository';
import {
  buildAuthSession,
  buildUserInfo,
  getUserRolesAndLocation,
} from './auth.helper.js';

export const loginService = async ({ identifier, password }) => {
  const user = await userRepository.findByIdentifier(identifier);

  if (!user) {
    throw new AppError('Email atau NIK Karyawan atau password salah', 401);
  }

  const isPasswordMatch = await bcrypt.compare(password, user.password);
  if (!isPasswordMatch) {
    throw new AppError('Email atau NIK Karyawan atau password salah', 401);
  }

  const { roles, location } = await getUserRolesAndLocation(user);
  const userInfo = buildUserInfo(user, {
    roles,
    location,
    activeRole: user.role,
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

  const { roles, location } = await getUserRolesAndLocation(user);
  const activeRole = roles.includes(decoded.role) ? decoded.role : user.role;
  const userInfo = buildUserInfo(user, { roles, location, activeRole });

  return buildAuthSession(userInfo);
};

export const registerService = async ({
  employee_id,
  name,
  email,
  password,
  phone,
  role,
  position,
  default_location_id,
}) => {
  const checkEmailPromise = email
    ? userRepository.findByIdentifier(email)
    : null;
  const checkEmployeeIdPromise = userRepository.findByIdentifier(employee_id);

  const [existingEmail, existingEmployeeId] = await Promise.all([
    checkEmailPromise,
    checkEmployeeIdPromise,
  ]);

  if (existingEmail) {
    throw new AppError('Email sudah terdaftar', 409);
  }
  if (existingEmployeeId) {
    throw new AppError('NIK Karyawan sudah terdaftar', 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const defaultRole = role || 'user';

  const newUser = await userRepository.create({
    employee_id,
    name,
    email,
    hashedPassword,
    phone,
    defaultRole,
    position,
    default_location_id,
  });

  await userRoleRepository.create({
    userId: newUser.id,
    role: defaultRole,
  });

  return {
    id: newUser.id,
    employee_id: newUser.employee_id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    roles: [defaultRole],
    phone: newUser.phone,
    position: newUser.position,
    default_location_id: newUser.default_location_id,
  };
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

  const { roles, location } = await getUserRolesAndLocation(user);
  if (!roles.includes(requestedRole)) {
    throw new AppError('Role tidak tersedia untuk akun ini', 403);
  }

  const userInfo = buildUserInfo(user, {
    roles,
    location,
    activeRole: requestedRole,
  });

  return buildAuthSession(userInfo);
};

export const changePasswordService = async ({
  userId,
  oldPassword,
  newPassword,
}) => {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
  if (!isPasswordValid) {
    throw new AppError('Password lama tidak sesuai', 401);
  }

  const hashedNewPassword = await bcrypt.hash(newPassword, 10);
  const isUpdateSuccess = await userRepository.updatePassword(
    userId,
    hashedNewPassword
  );

  return isUpdateSuccess;
};

export const forgotPasswordService = async ({ email }) => {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw new AppError('Email tidak ditemukan', 404);
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  const tokenExpires = new Date(Date.now() + 15 * 60 * 1000);

  await userRepository.updateResetPasswordToken(
    user.id,
    resetToken,
    tokenExpires
  );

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
  const isResetSuccess = await userRepository.resetPasswordWithToken(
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
