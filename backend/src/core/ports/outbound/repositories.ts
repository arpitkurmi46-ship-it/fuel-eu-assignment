import {
  Route,
  BankEntry,
  PoolMemberInput,
  PoolResult,
} from '../../domain';

/**
 * Port for managing Route data.
 * Implemented by an outbound adapter (e.g., Prisma).
 */
export interface IRouteRepository {
  // ... (all the methods from before, no changes)
  findAll(): Promise<Route[]>;
  findById(id: string): Promise<Route | null>;
  findByRouteId(routeId: string): Promise<Route | null>;
  findBaseline(year: number): Promise<Route | null>;
  setAsBaseline(routeId: string): Promise<Route>;
  findComparisonRoutes(year: number): Promise<Route[]>;
}

/**
 * Port for managing compliance, banking, and pooling data.
 */
export interface IComplianceRepository {
  // --- Banking (Article 20) ---

  createBankEntry(
    shipId: string,
    year: number,
    amount: number,
  ): Promise<BankEntry>;

  findAvailableBankEntries(shipId: string): Promise<BankEntry[]>;

  applyBankEntry(entryId: string): Promise<BankEntry>;

  // --- Pooling (Article 21) ---

  /**
   * REVISED: Saves a new pool and its members to the database.
   * @param poolResult - The calculated pool result to save.
   * @returns A promise resolving to the saved PoolResult.
   */
  savePool(poolResult: PoolResult): Promise<PoolResult>;
}