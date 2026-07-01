import { Op } from 'sequelize';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';

const { Location } = db;

// HELPER FUNCTION
const buildLocationSearchWhere = (q = '') => {
  const keyword = q.trim();

  if (!keyword) return {};

  return {
    [Op.or]: [
      { name: { [Op.like]: `%${keyword}%` } },
      { code: { [Op.like]: `%${keyword}%` } },
      { address: { [Op.like]: `%${keyword}%` } },
    ],
  };
};

// SERVICE
export const searchLocationsService = async (searchQuery, excludeIds = []) => {
  const locations = await Location.findAll({
    where: {
      is_active: true,
      ...buildLocationSearchWhere(searchQuery),
      ...(excludeIds.length > 0 && {
        id: { [Op.notIn]: excludeIds }
      }),
    },
    attributes: ['id', 'name', 'code', 'address'],
    order: [['name', 'ASC']],
    limit: 15,
  });

  return locations;
};

export const getAllLocationsService = async ({ q, is_active, page, limit }) => {
  const offset = (page - 1) * limit;

  const where = {
    ...buildLocationSearchWhere(q),
  };

  if (typeof is_active === 'boolean') {
    where.is_active = is_active;
  }

  const { rows, count } = await Location.findAndCountAll({
    where,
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

export const createLocationService = async (payload) => {
  let locationCode = payload.code?.trim();

  const TYPE_PREFIXES = {
    factory: 'FAC',
    office: 'OFC',
    other: 'OTH',
  };

  if (!locationCode) {
    const prefix = TYPE_PREFIXES[payload.type];
    if (!prefix) {
      throw new AppError('Tipe lokasi tidak valid untuk pembuatan kode otomatis', 400);
    }

    // Location Code Generator
    const words = payload.name.trim().split(/\s+/);
    const targetWord = words.length > 1 ? words[1] : words[0];
    const nameAbbreviation = targetWord.toUpperCase().substring(0, 3);

    let generatedCode = `${prefix}-${nameAbbreviation}`;
    let isDuplicate = await Location.findOne({ where: { code: generatedCode } });
    let counter = 1;

    while (isDuplicate) {
      generatedCode = `${prefix}-${nameAbbreviation}${counter}`;
      isDuplicate = await Location.findOne({ where: { code: generatedCode } });
      counter++;
    }

    locationCode = generatedCode;
  } else {
    const existingLocation = await Location.findOne({
      where: { code: locationCode },
    });

    if (existingLocation) {
      throw new AppError('Kode lokasi sudah digunakan', 409);
    }
  }

  const finalPayload = {
    ...payload,
    code: locationCode,
  };

  const location = await Location.create(finalPayload);
  return location;
};

export const getLocationByIdService = async (id) => {
  const location = await Location.findByPk(id);

  if (!location) {
    throw new AppError('Lokasi tidak ditemukan', 404);
  }

  return location;
};

export const updateLocationService = async (id, payload) => {
  const location = await Location.findByPk(id);

  if (!location) {
    throw new AppError('Lokasi tidak ditemukan', 404);
  }

  if (payload.code && payload.code !== location.code) {
    const existingLocation = await Location.findOne({
      where: {
        code: payload.code,
        id: { [Op.ne]: id },
      },
    });

    if (existingLocation) {
      throw new AppError('Kode lokasi sudah digunakan', 409);
    }
  }

  await location.update(payload);

  return location;
};

export const deleteLocationService = async (id) => {
  const location = await Location.findByPk(id);

  if (!location) {
    throw new AppError('Lokasi tidak ditemukan', 404);
  }

  await location.update({ is_active: false });

  return null;
};

/**
 * DELETE PERMANENTLY SERVICE
 * (Belum dibuat / Rencana Jangka Panjang)
 * * Rencana Alur Kerja & Algoritma:
 * 1. Fitur ini membutuhkan 2 tahapan API (Endpoint Terpisah) demi menjaga integritas data operasional:
 * - API Tahap 1: GET /locations/:id/check-dependencies (Untuk menghitung dampak/korban)
 * - API Tahap 2: DELETE /locations/:id (Untuk eksekusi hapus permanen)
 * * 2. Alur UX di Frontend (Skenario Warning):
 * - Ketika Admin klik 'Hapus Permanen', panggil API Tahap 1 untuk menghitung jumlah user terikat.
 * - Tampilkan Modal/Pop-up Peringatan ke Admin:
 * "[X] user terhubung dengan lokasi ini. Jika Anda yakin untuk hapus permanen lokasi ini,
 * lokasi bekerja [X] user akan dikosongkan (menjadi NULL)."
 * * 3. Pilihan Aksi pada Pop-up:
 * - [Batal] -> Tutup modal, batalkan aksi.
 * - [Ubah Lokasi Dulu] -> Redirect admin ke halaman manajemen user untuk update manual.
 * - [Ya, Hapus Permanen] -> Eksekusi API Tahap 2.
 * * 4. Catatan Database & Sequelize:
 * - Karena relasi `default_location_id` di tabel users menggunakan `onDelete: 'SET NULL'`,
 * kita CUKUP memanggil `Location.destroy()` saja pada API Tahap 2.
 * - Database engine (MySQL/PostgreSQL) otomatis mengubah semua foreign key user yang terdampak
 * menjadi NULL di latar belakang secara aman tanpa perlu looping manual di core system backend.
 */
