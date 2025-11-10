import {
  Route,
  ComparisonResult,
  ComplianceBalance,
  BankEntry,
  PoolMemberInput,
  PoolResult,
} from '../../domain';

/**
 * Port defining all features related to Routes and Comparison.
 */
export interface IRouteService {
  listAllRoutes(): Promise<Route[]>;
  setRouteAsBaseline(routeId: string): Promise<Route>;
  getComparison(year: number): Promise<{
    baseline: Route | null;
    comparisons: ComparisonResult[];
    targetIntensity: number;
  }>;
}

/**
 * Port defining features for Compliance, Banking, and Pooling.
 */
export interface IComplianceService {
  /**
   * Gets the raw Compliance Balance (CB) for a ship in a year.
   * This is the calculation *before* any banking is applied.
   * @param shipId - The ship ID (we'll use routeId for simplicity).
   * @param year - The year to calculate.
   */
  getComplianceBalance(
    shipId: string,
    year: number,
  ): Promise<ComplianceBalance>;

  /**
   * Gets the *adjusted* CB after applying banked surplus.
   * @param shipId - The ship ID.
   * @param year - The year of the deficit.
   */
  getAdjustedComplianceBalance(
    shipId: string,
    year: number,
  ): Promise<{ cb: number; applied: number; cbAfter: number }>;

  /**
   * Banks the current year's surplus.
   * @param shipId - The ship ID.
   * @param year - The year of the surplus.
   */
  bankSurplus(shipId: string, year: number): Promise<BankEntry>;

  /**
   * Applies available banked surplus to the current year's deficit.
   * @param shipId - The ship ID.
   * @param year - The year of the deficit.
   */
  applyBankedSurplus(
    shipId: string,
    year: number,
  ): Promise<{ applied: number; newCb: number }>;

  /**
   * Creates a new pool.
   * @param year - The year of the pool.
   * @param members - The members to include in the pool.
   */
  createPool(year: number, members: PoolMemberInput[]): Promise<PoolResult>;
}