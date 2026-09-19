import {
  assignDriverService,
  cancelDriverAssignmentService,
  createBoxService,
  deleteBoxByIdService,
  getAllBoxesService,
  getBoxByIdService,
  getBoxShipmentsService,
  getIncomingBoxesService,
  getManualPickupOptionsService,
  getOpenBoxService,
  lockBoxService,
  removeShipmentFromBoxService,
  scanShipmentToBoxService,
  searchBoxesService,
  unlockBoxService,
  updateBoxByIdService,
} from '#services/box.service';
import { asyncHandler } from '#utils/async-handler';
import {
  assignDriverSchema,
  boxIdParamSchema,
  boxQuerySchema,
  boxShipmentsQuerySchema,
  createBoxSchema,
  lockBoxSchema,
  manualPickupOptionsQuerySchema,
  openBoxQuerySchema,
  removeShipmentFromBoxSchema,
  scanShipmentToBoxSchema,
  searchBoxQuerySchema,
  updateBoxSchema,
} from '#validations/box.validation';

export const searchBoxes = asyncHandler(async (req, res) => {
  const validatedQuery = searchBoxQuerySchema.parse(req.query);

  const boxes = await searchBoxesService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Hasil pencarian box berhasil diambil',
    data: boxes,
  });
});

export const getAllBoxes = asyncHandler(async (req, res) => {
  const validatedQuery = boxQuerySchema.parse(req.query);

  const result = await getAllBoxesService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar box berhasil diambil',
    data: result,
  });
});

export const getManualPickupOptions = asyncHandler(async (req, res) => {
  const validatedQuery = manualPickupOptionsQuerySchema.parse(req.query);
  const result = await getManualPickupOptionsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Opsi box untuk pickup manual berhasil diambil',
    data: result,
  });
});

export const createBox = asyncHandler(async (req, res) => {
  const validatedData = createBoxSchema.parse(req.body);

  const result = await createBoxService(validatedData);

  return res.status(result.is_existing ? 200 : 201).json({
    success: true,
    message: result.is_existing
      ? 'Box untuk lokasi dan tanggal ini sudah ada'
      : 'Box berhasil dibuat',
    data: result.box,
  });
});

export const getBoxById = asyncHandler(async (req, res) => {
  const { id } = boxIdParamSchema.parse(req.params);

  const box = await getBoxByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Detail box berhasil diambil',
    data: box,
  });
});

export const scanShipmentToBox = asyncHandler(async (req, res) => {
  const { id } = boxIdParamSchema.parse(req.params);
  const validatedData = scanShipmentToBoxSchema.parse(req.body);
  const userId = req.user.id;

  const result = await scanShipmentToBoxService(id, userId, validatedData);

  return res.status(200).json({
    success: true,
    message:
      result.action === 're_added_to_box'
        ? 'Shipment berhasil dimasukkan ulang ke box'
        : 'Shipment berhasil dimasukkan ke box',
    data: result,
  });
});

export const lockBox = asyncHandler(async (req, res) => {
  const { id } = boxIdParamSchema.parse(req.params);
  const validatedData = lockBoxSchema.parse(req.body ?? {});
  const userId = req.user.id;

  const log = req.log.child({
    controller: 'BoxController',
    action: 'lock_box',
    boxId: id,
    userId: userId,
  });
  log.info('Lock box request started');

  const result = await lockBoxService(id, userId, validatedData, {
    logger: log,
  });

  return res.status(200).json({
    success: true,
    message: 'Box berhasil dikunci',
    data: result,
  });
});

export const updateBoxById = asyncHandler(async (req, res) => {
  const { id } = boxIdParamSchema.parse(req.params);
  const validatedData = updateBoxSchema.parse(req.body);

  const box = await updateBoxByIdService(id, validatedData, {
    actor: req.user,
  });

  return res.status(200).json({
    success: true,
    message: 'Box berhasil diperbarui',
    data: box,
  });
});

export const deleteBoxById = asyncHandler(async (req, res) => {
  const { id } = boxIdParamSchema.parse(req.params);

  await deleteBoxByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Box berhasil dihapus permanen',
    data: null,
  });
});

export const getOpenBox = asyncHandler(async (req, res) => {
  const validatedQuery = openBoxQuerySchema.parse(req.query);

  const box = await getOpenBoxService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: box
      ? 'Box open berhasil diambil'
      : 'Box open tidak ditemukan untuk lokasi dan tanggal ini',
    data: box,
  });
});

export const getBoxShipments = asyncHandler(async (req, res) => {
  const { id } = boxIdParamSchema.parse(req.params);
  const validatedQuery = boxShipmentsQuerySchema.parse(req.query);

  const result = await getBoxShipmentsService(id, validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Isi box berhasil diambil',
    data: result,
  });
});

export const removeShipmentFromBox = asyncHandler(async (req, res) => {
  const { id } = boxIdParamSchema.parse(req.params);
  const validatedData = removeShipmentFromBoxSchema.parse(req.body);
  const userId = req.user.id;

  const result = await removeShipmentFromBoxService(id, userId, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Shipment berhasil dikeluarkan dari box',
    data: result,
  });
});

export const getIncomingBoxes = asyncHandler(async (req, res) => {
  const validatedQuery = searchBoxQuerySchema.parse(req.query);

  const locationId =
    validatedQuery.location_id ||
    req.user?.default_location_id ||
    req.user?.location_id;

  const boxes = await getIncomingBoxesService({
    ...validatedQuery,
    location_id: locationId,
  });

  return res.status(200).json({
    success: true,
    message: 'Daftar box incoming berhasil diambil',
    data: boxes,
  });
});

export const assignDriver = asyncHandler(async (req, res) => {
  const { id } = boxIdParamSchema.parse(req.params);
  const validatedData = assignDriverSchema.parse(req.body);
  const result = await assignDriverService(id, req.user, validatedData);

  return res.status(201).json({
    success: true,
    message: 'Driver berhasil ditugaskan ke box',
    data: result,
  });
});

export const unlockBox = asyncHandler(async (req, res) => {
  const { id } = boxIdParamSchema.parse(req.params);
  const result = await unlockBoxService(id, req.user);

  return res.status(200).json({
    success: true,
    message: 'Box berhasil dibuka',
    data: result,
  });
});

export const cancelDriverAssignment = asyncHandler(async (req, res) => {
  const { id } = boxIdParamSchema.parse(req.params);
  const result = await cancelDriverAssignmentService(id, req.user);

  return res.status(200).json({
    success: true,
    message: 'Penugasan driver berhasil dibatalkan',
    data: result,
  });
});
