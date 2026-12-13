import { asyncHandler } from '#shared/utils/async-handler';

import * as service from './ba-admin.service.js';

export const baAdminControllers = {
  listUserRoles: asyncHandler(async (req, res) => {
    const data = await service.listUserRoles();
    return res.status(200).json({ success: true, message: 'Daftar role BA berhasil diambil', data });
  }),
  createUserRole: asyncHandler(async (req, res) => {
    const data = await service.createUserRole(req.user, req.validatedBody);
    return res.status(201).json({ success: true, message: 'Role BA berhasil ditambahkan', data });
  }),
  deleteUserRole: asyncHandler(async (req, res) => {
    await service.deleteUserRole(req.user, req.validatedParams.id);
    return res.status(200).json({ success: true, message: 'Role BA berhasil dihapus', data: null });
  }),
  replaceUserRoles: asyncHandler(async (req, res) => {
    const data = await service.replaceUserRoles(req.user, req.validatedParams.userId, req.validatedBody.roles, req.validatedBody.expected_roles);
    return res.status(200).json({ success: true, message: 'Role BA berhasil diperbarui', data });
  }),
  listTypes: asyncHandler(async (req, res) => {
    const data = await service.listTypes();
    return res.status(200).json({ success: true, message: 'Daftar tipe BA berhasil diambil', data });
  }),
  getType: asyncHandler(async (req, res) => {
    const data = await service.getType(req.validatedParams.id);
    return res.status(200).json({ success: true, message: 'Detail tipe BA berhasil diambil', data });
  }),
  createType: asyncHandler(async (req, res) => {
    const data = await service.createType(req.user, req.validatedBody);
    return res.status(201).json({ success: true, message: 'Tipe BA berhasil dibuat', data });
  }),
  patchType: asyncHandler(async (req, res) => {
    const data = await service.patchType(req.user, req.validatedParams.id, req.validatedBody);
    return res.status(200).json({ success: true, message: 'Tipe BA berhasil diperbarui', data });
  }),
  listFlows: asyncHandler(async (req, res) => {
    const data = await service.listFlows(req.validatedQuery.type_id);
    return res.status(200).json({ success: true, message: 'Daftar flow BA berhasil diambil', data });
  }),
  getFlow: asyncHandler(async (req, res) => {
    const data = await service.getFlow(req.validatedParams.id);
    return res.status(200).json({ success: true, message: 'Detail flow BA berhasil diambil', data });
  }),
  createFlow: asyncHandler(async (req, res) => {
    const data = await service.createFlow(req.user, req.validatedBody);
    return res.status(201).json({ success: true, message: 'Flow BA berhasil dibuat', data });
  }),
  patchFlow: asyncHandler(async (req, res) => {
    const data = await service.patchFlow(req.user, req.validatedParams.id, req.validatedBody);
    return res.status(200).json({ success: true, message: 'Flow BA berhasil diperbarui', data });
  }),
  setDefaultFlow: asyncHandler(async (req, res) => {
    const data = await service.setDefaultFlow(req.user, req.validatedParams.id);
    return res.status(200).json({ success: true, message: 'Flow default berhasil ditetapkan', data });
  }),
  listMappings: asyncHandler(async (req, res) => {
    const data = await service.listMappings(req.validatedQuery.flow_id);
    return res.status(200).json({ success: true, message: 'Daftar mapping PIC berhasil diambil', data });
  }),
  getMapping: asyncHandler(async (req, res) => {
    const data = await service.getMapping(req.validatedParams.id);
    return res.status(200).json({ success: true, message: 'Detail mapping PIC berhasil diambil', data });
  }),
  createMapping: asyncHandler(async (req, res) => {
    const data = await service.createMapping(req.user, req.validatedBody);
    return res.status(201).json({ success: true, message: 'Mapping PIC berhasil dibuat', data });
  }),
  patchMapping: asyncHandler(async (req, res) => {
    const data = await service.patchMapping(req.user, req.validatedParams.id, req.validatedBody);
    return res.status(200).json({ success: true, message: 'Mapping PIC berhasil diperbarui', data });
  }),
  setDefaultMapping: asyncHandler(async (req, res) => {
    const data = await service.setDefaultMapping(req.user, req.validatedParams.id);
    return res.status(200).json({ success: true, message: 'Mapping default berhasil ditetapkan', data });
  }),
};
