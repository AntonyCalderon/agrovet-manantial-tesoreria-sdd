import { Router } from 'express';import { requireSession } from '../../middleware/session.js';import { permit } from '../../middleware/authorize.js';import { getSummary } from './controller.js';
export const reportRoutes=Router();reportRoutes.use(requireSession);reportRoutes.get('/reports/summary',permit('reports.read'),getSummary);
