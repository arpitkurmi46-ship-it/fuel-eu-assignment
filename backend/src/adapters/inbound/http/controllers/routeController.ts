import { Request, Response, NextFunction } from 'express';
import { IRouteService } from '../../../../core/ports/inbound/services';

export class RouteController {
  constructor(private routeService: IRouteService) {}

  // Note: No try/catch needed because we use 'express-async-errors'
  
  async listAllRoutes(req: Request, res: Response, next: NextFunction) {
    const routes = await this.routeService.listAllRoutes();
    res.status(200).json(routes);
  }

  async setRouteAsBaseline(req: Request, res: Response, next: NextFunction) {
    const { id } = req.params;
    const route = await this.routeService.setRouteAsBaseline(id);
    res.status(200).json(route);
  }

  async getComparison(req: Request, res: Response, next: NextFunction) {
    const year = parseInt(req.query.year as string, 10);
    if (isNaN(year)) {
      throw new Error('Valid "year" query parameter is required.');
    }
    const comparisonData = await this.routeService.getComparison(year);
    res.status(200).json(comparisonData);
  }
}