import { Request, Response, NextFunction } from 'express';
import { IComplianceService } from '../../../../core/ports/inbound/services';
import { PoolMemberInput } from '../../../../core/domain';

export class ComplianceController {
  constructor(private complianceService: IComplianceService) {}

  async getComplianceBalance(req: Request, res: Response, next: NextFunction) {
    const { shipId, year } = req.query;
    if (!shipId || !year) {
      throw new Error('shipId and year query parameters are required.');
    }
    const cb = await this.complianceService.getComplianceBalance(
      shipId as string,
      parseInt(year as string),
    );
    res.status(200).json(cb);
  }
  
  async getAdjustedBalance(req: Request, res: Response, next: NextFunction) {
    const { shipId, year } = req.query;
    if (!shipId || !year) {
      throw new Error('shipId and year query parameters are required.');
    }
    const cb = await this.complianceService.getAdjustedComplianceBalance(
      shipId as string,
      parseInt(year as string),
    );
    res.status(200).json(cb);
  }

  async bankSurplus(req: Request, res: Response, next: NextFunction) {
    const { shipId, year } = req.body;
    const entry = await this.complianceService.bankSurplus(shipId, year);
    res.status(201).json(entry);
  }

  async applyBankedSurplus(req: Request, res: Response, next: NextFunction) {
    const { shipId, year } = req.body;
    const result = await this.complianceService.applyBankedSurplus(shipId, year);
    res.status(200).json(result);
  }

  async createPool(req: Request, res: Response, next: NextFunction) {
    const { year, members } = req.body as { year: number; members: PoolMemberInput[] };
    if (!year || !members || members.length === 0) {
      throw new Error('year and a non-empty array of members are required.');
    }
    const pool = await this.complianceService.createPool(year, members);
    res.status(201).json(pool);
  }
}