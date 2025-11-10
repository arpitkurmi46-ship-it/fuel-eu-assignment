import { Router } from 'express';
import { RouteController } from '../controllers/routeController';
import { ComplianceController } from '../controllers/complianceController';

// This function creates a router for the /routes endpoints
// FIX: Was (controller: RouteController)_ => ...
export const createRouteRouter = (controller: RouteController) => {
  const router = Router();
  router.get('/', (req, res, next) => controller.listAllRoutes(req, res, next));
  router.get('/comparison', (req, res, next) => controller.getComparison(req, res, next));
  router.post('/:id/baseline', (req, res, next) => controller.setRouteAsBaseline(req, res, next));
  return router;
};

// This function creates the router for all other endpoints
// FIX: Was (controller: ComplianceController)_ => ...
export const createComplianceRouter = (controller: ComplianceController) => {
  const router = Router();
  
  // /compliance
  router.get('/compliance/cb', (req, res, next) => controller.getComplianceBalance(req, res, next));
  router.get('/compliance/adjusted-cb', (req, res, next) => controller.getAdjustedBalance(req, res, next));

  // /banking
  router.post('/banking/bank', (req, res, next) => controller.bankSurplus(req, res, next));
  router.post('/banking/apply', (req, res, next) => controller.applyBankedSurplus(req, res, next));

  // /pools
  router.post('/pools', (req, res, next) => controller.createPool(req, res, next));
  
  return router;
};