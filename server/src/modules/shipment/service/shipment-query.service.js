import { findById as findLocationById } from '#modules/location/location.repository';
import { AppError } from '#shared/errors/app.error';

export const getShipmentOperationModeService = async (originLocationId) => {
  const location = await findLocationById(originLocationId);

  if (!location) {
    throw new AppError('Lokasi asal tidak ditemukan', 404);
  }

  return location.operation_mode;
};
