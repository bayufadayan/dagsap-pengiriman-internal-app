import { Op } from 'sequelize';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import db from '#database/models/index';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '#utils/jwt';
import { AppError } from '#errors/app.error';
import { sendEmail } from '#utils/sendEmail';

const { User, Location, UserRole } = db;

export const loginService = async ({ identifier, password }) => {
  const user = await User.findOne({
    where: {
      [Op.or]: [{ email: identifier }, { employee_id: identifier }],
    },
  });

  if (!user) {
    throw new AppError('Invalid email/employee_id or password', 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new AppError('Invalid email/employee_id or password', 401);
  }

  const locationDetails = await Location.findByPk(user.default_location_id, {
    attributes: ['id', 'name', 'code'],
  });

  const userRoles = await UserRole.findAll({
    where: {
      user_id: user.id,
    },
    attributes: ['role'],
    order: [['created_at', 'ASC']],
  });

  let roles = userRoles.map((item) => item.role);

  if (!roles.includes(user.role)) {
    roles = [user.role, ...roles];
  }

  const tokenPayload = {
    id: user.id,
    email: user.email,
    employee_id: user.employee_id,
    role: user.role,
    roles,
    phone: user.phone,
    position: user.position,
    location: locationDetails,
  };

  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      employee_id: user.employee_id,
      role: user.role,
      roles,
      phone: user.phone,
      position: user.position,
      location: locationDetails,
    },
  };
};

export const refreshSessionService = async (token) => {
  if (!token) {
    throw new AppError('Refresh token wajib disertakan', 400);
  }

  try {
    const decoded = verifyRefreshToken(token);
    const user = await User.findByPk(decoded.id);

    if (!user) {
      throw new AppError('User tidak ditemukan', 404);
    }
    if (!user.is_active) {
      throw new AppError('Akun tidak aktif', 403);
    }

    const locationDetails = await Location.findByPk(user.default_location_id, {
      attributes: ['id', 'name', 'code'],
    });

    const userRoles = await UserRole.findAll({
      where: {
        user_id: user.id,
      },
      attributes: ['role'],
      order: [['created_at', 'ASC']],
    });

    let roles = userRoles.map((item) => item.role);

    if (!roles.includes(user.role)) {
      roles = [user.role, ...roles];
    }

    const activeRole = roles.includes(decoded.role) ? decoded.role : user.role;
    const tokenPayload = {
      id: user.id,
      email: user.email,
      employee_id: user.employee_id,
      role: activeRole,
      roles,
      phone: user.phone,
      position: user.position,
      location: locationDetails,
    };

    const newAccessToken = generateAccessToken(tokenPayload);
    return {
      accessToken: newAccessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        employee_id: user.employee_id,
        role: activeRole,
        roles,
        phone: user.phone,
        position: user.position,
        location: locationDetails,
      },
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError(
      'Refresh token tidak valid atau sudah kedaluwarsa, silakan login ulang',
      401
    );
  }
};

export const registerService = async ({
  employee_id,
  name,
  email,
  password,
  role,
  phone,
  position,
  default_location_id,
}) => {
  if (email) {
    const isEmailExist = await User.findOne({
      where: { email },
    });

    if (isEmailExist) {
      throw new AppError('Email sudah terdaftar', 409);
    }
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const defaultRole = role || 'user';

  const newUser = await User.create({
    employee_id,
    name,
    email,
    password: hashedPassword,
    phone,
    role: defaultRole,
    position,
    default_location_id,
  });

  await UserRole.create({
    user_id: newUser.id,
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

export const changePasswordService = async (userId, { oldPassword, newPassword }) => {
  const user = await User.findByPk(userId);
  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
  if (!isPasswordValid) {
    throw new AppError('Password lama tidak sesuai', 401);
  }

  const hashedNewPassword = await bcrypt.hash(newPassword, 10);

  user.password = hashedNewPassword;
  await user.save();

  return true;
};

export const forgotPasswordService = async ({ email }) => {
  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw new AppError('Email tidak ditemukan', 404);
  }

  const resetToken = crypto.randomBytes(32).toString('hex');

  user.reset_password_token = resetToken;
  user.reset_password_expires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

  const message = `
    <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #333;">
      <h2>Halo ${user.fullname},</h2>
      <p>Kamu baru saja meminta instruksi untuk mereset password akunmu.</p>
      <p>Silakan klik tombol di bawah ini untuk membuat password baru:</p>
      <a href="${resetUrl}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
      <p style="margin-top: 20px;">Link ini hanya berlaku selama <strong>15 menit</strong>.</p>
      <p>Jika kamu tidak pernah meminta reset password, abaikan saja email ini. Akunmu tetap aman.</p>
    </div>
  `;

  await sendEmail({
    email: user.email,
    subject: 'Reset Password - Sistem Pengiriman Internal Dagsap',
    message,
  });

  return true;
};

export const resetPasswordService = async ({ token, newPassword }) => {
  const user = await User.findOne({
    where: {
      reset_password_token: token,
      reset_password_expires: {
        [Op.gt]: new Date(),
      },
    },
  });

  if (!user) {
    throw new AppError('Token tidak valid atau sudah kedaluwarsa', 400);
  }

  const hashedNewPassword = await bcrypt.hash(newPassword, 10);

  user.password = hashedNewPassword;
  user.reset_password_token = null;
  user.reset_password_expires = null;

  await user.save();

  return true;
};

export const logoutService = async () => {
  return true;
};

export const switchRoleService = async (userId, requestedRole) => {
  if (!requestedRole || typeof requestedRole !== 'string') {
    throw new AppError('Role wajib diisi', 400);
  }

  const role = requestedRole.trim().toLowerCase();

  const user = await User.findByPk(userId);

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  if (!user.is_active) {
    throw new AppError('Akun tidak aktif', 403);
  }

  const userRoles = await UserRole.findAll({
    where: {
      user_id: user.id,
    },
    attributes: ['role'],
    order: [['created_at', 'ASC']],
  });

  const roles = userRoles.map((item) => item.role);

  if (!roles.includes(role)) {
    throw new AppError('Role tidak tersedia untuk akun ini', 403);
  }

  const locationDetails = await Location.findByPk(user.default_location_id, {
    attributes: ['id', 'name', 'code'],
  });

  const tokenPayload = {
    id: user.id,
    email: user.email,
    employee_id: user.employee_id,
    role,
    roles,
    phone: user.phone,
    position: user.position,
    location: locationDetails,
  };

  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      employee_id: user.employee_id,
      role,
      roles,
      phone: user.phone,
      position: user.position,
      location: locationDetails,
    },
  };
};