// ==========================================
// Base Service (CRUD)
// ==========================================

import * as locationRepository from '#modules/location/location.repository';
import { AppError } from '#shared/errors/app.error';

export const createLocationService = async ({
  name,
  code,
  type,
  operationMode,
  pickupMethod,
  address,
  phone,
  isActive,
}) => {
  let locationCode = code?.trim() ?? '';

  if (!locationCode) {
    const words = name.trim().split(/\s+/);
    const targetWord = words.length > 1 ? words[1] : words[0];
    const baseCode = targetWord.toUpperCase().substring(0, 3);

    let generatedCode = baseCode;
    let existingLocation = await locationRepository.findByCode(generatedCode);
    let counter = 1;

    while (existingLocation) {
      generatedCode = `${baseCode}${counter}`;
      existingLocation = await locationRepository.findByCode(generatedCode);
      counter++;
    }

    locationCode = generatedCode;
  } else {
    const existingLocation = await locationRepository.findByCode(locationCode);

    if (existingLocation) {
      throw new AppError('Kode lokasi sudah digunakan', 409);
    }
  }

  const newLocation = await locationRepository.create({
    name,
    code: locationCode,
    type,
    operationMode,
    pickupMethod,
    address,
    phone,
    isActive,
  });

  return newLocation;
};

export const getLocationsService = async ({ page, limit, ...filters }) => {
  const offset = (page - 1) * limit;

  const { rows, count } = await locationRepository.findAndCount({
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

export const getLocationByIdService = async (id) => {
  const location = await locationRepository.findById(id);

  if (!location) {
    throw new AppError('Lokasi tidak ditemukan', 404);
  }

  return location;
};

// ==========================================
// Business Operations / Domain Logic
// ==========================================
