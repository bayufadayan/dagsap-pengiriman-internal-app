import { asyncHandler } from '#utils/asyncHandler';
import { createShipmentSchema } from '#validations/shipment.validation';
import { createShipmentService } from '#services/shipment.service';

export const createShipment = asyncHandler(async (req, res) => {
  const validatedData = createShipmentSchema.parse(req.body);
  const creatorUserId = req.user.id;
  const result = await createShipmentService(creatorUserId, validatedData);

  return res.status(201).json({
    success: true,
    message: 'Resi pengiriman berhasil dibuat',
    data: result,
  });
});
