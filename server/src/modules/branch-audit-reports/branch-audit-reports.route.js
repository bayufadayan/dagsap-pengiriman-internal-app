import express from 'express';

import barRecordRoutes from './bar-record/bar-record.route.js';
import barRoleRoutes from './bar-role/bar-role.route.js';
import barSectionRoutes from './bar-section/bar-section.route.js';
import barTypeRoutes from './bar-type/bar-type.route.js';
import barTypeSectionRoutes from './bar-type-section/bar-type-section.route.js';
import barUserRoleRoutes from './bar-user-role/bar-user-role.route.js';

const router = express.Router();

router.use('/roles', barRoleRoutes);
router.use('/user-roles', barUserRoleRoutes);
router.use('/types', barTypeRoutes);
router.use('/sections', barSectionRoutes);
router.use('/records', barRecordRoutes);
router.use('/', barTypeSectionRoutes);

export default router;
