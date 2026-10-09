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
  accessType,
  transaction,
}) => {
  let locationCode = code?.trim() ?? '';

  if (!locationCode) {
    const words = name.trim().split(/\s+/);
    const targetWord = words.length > 1 ? words[1] : words[0];
    const baseCode = targetWord.toUpperCase().substring(0, 3);

    let generatedCode = baseCode;
    let existingLocation = await locationRepository.findByCode(generatedCode, {
      transaction,
    });
    let counter = 1;

    while (existingLocation) {
      generatedCode = `${baseCode}${counter}`;
      existingLocation = await locationRepository.findByCode(generatedCode, {
        transaction,
      });
      counter++;
    }

    locationCode = generatedCode;
  } else {
    const existingLocation = await locationRepository.findByCode(locationCode, {
      transaction,
    });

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
    accessType,
    transaction,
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

export const updateLocationService = async (id, payload) => {
  const location = await locationRepository.findById(id);

  if (!location) {
    throw new AppError('Lokasi tidak ditemukan', 404);
  }

  if (payload.code !== undefined) {
    const existingLocation = await locationRepository.findByCode(payload.code);

    if (existingLocation && existingLocation.id !== id) {
      throw new AppError('Kode lokasi sudah digunakan', 409);
    }
  }

  const updatedLocation = await locationRepository.updateById(id, {
    name: payload.name,
    code: payload.code,
    type: payload.type,
    operationMode: payload.operation_mode,
    pickupMethod: payload.pickup_method,
    address: payload.address,
    phone: payload.phone,
    isActive: payload.is_active,
  });

  return updatedLocation;
};

export const deleteLocationService = async (id) => {
  const location = await locationRepository.findById(id);

  if (!location) {
    throw new AppError('Lokasi tidak ditemukan', 404);
  }

  await locationRepository.deleteById(id);

  return true;
};
