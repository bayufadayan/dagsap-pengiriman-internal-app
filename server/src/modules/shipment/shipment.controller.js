import { OPERATION_MODE } from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';
import { asyncHandler } from '#shared/utils/async-handler';

import {
  createShipmentPicLessService,
  createShipmentStandardService,
  getShipmentOperationModeService,
} from './shipment.service.js';

export const createShipmentController = asyncHandler(async (req, res) => {
  const payload = req.validatedBody;
  const userId = req.user.id;

  const operationMode = await getShipmentOperationModeService(
    payload.origin_location_id
  );

  let shipment;

  if (operationMode === OPERATION_MODE.STANDARD) {
    shipment = await createShipmentStandardService(userId, payload);
  } else if (operationMode === OPERATION_MODE.PIC_LESS) {
    shipment = await createShipmentPicLessService(userId, payload);
  } else {
    throw new AppError('Alur lokasi asal tidak dikenal', 400);
  }

  return res.status(201).json({
    success: true,
    message: 'Shipment berhasil dibuat',
    data: shipment,
  });
});
