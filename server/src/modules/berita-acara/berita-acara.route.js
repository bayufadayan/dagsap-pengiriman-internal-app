import express from 'express';

import baApprovalRoutes from './ba-approval/ba-approval.route.js';
import baApprovalFlowRoutes from './ba-approval-flow/ba-approval-flow.route.js';
import baPicMappingRoutes from './ba-pic-mapping/ba-pic-mapping.route.js';
import baRecordRoutes from './ba-record/ba-record.route.js';
import baTypeRoutes from './ba-type/ba-type.route.js';
import baUserRoleRoutes from './ba-user-role/ba-user-role.route.js';

const router = express.Router();

router.use('/user-roles', baUserRoleRoutes);
router.use('/types', baTypeRoutes);
router.use('/flows', baApprovalFlowRoutes);
router.use('/mappings', baPicMappingRoutes);
router.use('/records', baRecordRoutes);
router.use('/approvals', baApprovalRoutes);

export default router;
