import express from 'express';

import { validateQuery } from '#shared/middlewares/validation.middleware';

import { dashboardControllers } from './dashboard.controller.js';
import { dashboardQuery } from './dashboard.validation.js';

const router = express.Router();

router.get('/dashboard/overview', validateQuery(dashboardQuery), dashboardControllers.overview);
router.get('/dashboard/trends', validateQuery(dashboardQuery), dashboardControllers.trends);
router.get('/dashboard/rankings', validateQuery(dashboardQuery), dashboardControllers.rankings);
router.get('/dashboard/alerts', validateQuery(dashboardQuery), dashboardControllers.alerts);
router.get('/dashboard/recent-activities', validateQuery(dashboardQuery), dashboardControllers.recent);

export default router;
