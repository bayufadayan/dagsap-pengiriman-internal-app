// ==========================================
// Base Service (CRUD)
// ==========================================

import { AppError } from '#shared/errors/app.error';
import * as locationRepository from '#modules/location/location.repository';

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

// ==========================================
// Business Operations / Domain Logic
// ==========================================
