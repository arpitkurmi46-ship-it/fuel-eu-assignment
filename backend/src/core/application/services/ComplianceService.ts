import {
  ComplianceBalance,
  BankEntry,
  PoolMemberInput,
  PoolResult,
} from '../../domain';
import { IComplianceService } from '../../ports/inbound/services';
import {
  IRouteRepository,
  IComplianceRepository,
} from '../../ports/outbound/repositories';

// --- CONSTANTS from the brief ---
const TARGET_INTENSITY_2025 = 89.3368; // 2% below 91.16
const ENERGY_CONVERSION_FACTOR = 41000; // MJ/t

export class ComplianceService implements IComplianceService {
  constructor(
    private routeRepo: IRouteRepository,
    private complianceRepo: IComplianceRepository,
  ) {}

  // ... (getComplianceBalance, bankSurplus, getAdjustedComplianceBalance, applyBankedSurplus...
  //      all of these are unchanged) ...

  /**
   * Calculates the raw Compliance Balance (CB) for a ship.
   */
  async getComplianceBalance(
    shipId: string,
    year: number,
  ): Promise<ComplianceBalance> {
    const route = await this.routeRepo.findByRouteId(shipId);
    if (!route || route.year !== year) {
      throw new Error(`Route ${shipId} for year ${year} not found.`);
    }
    const targetIntensity = TARGET_INTENSITY_2025;
    const actualIntensity = route.ghgIntensity;
    const energyInScope = route.fuelConsumption * ENERGY_CONVERSION_FACTOR;
    const cbGco2eq = (targetIntensity - actualIntensity) * energyInScope;
    return {
      shipId,
      year,
      cbGco2eq,
      actualIntensity,
      targetIntensity,
      energyInScope,
    };
  }

  /**
   * Banks a surplus (if one exists).
   */
  async bankSurplus(shipId: string, year: number): Promise<BankEntry> {
    const { cbGco2eq } = await this.getComplianceBalance(shipId, year);
    if (cbGco2eq <= 0) {
      throw new Error('No surplus to bank. Compliance Balance is zero or negative.');
    }
    return this.complianceRepo.createBankEntry(shipId, year, cbGco2eq);
  }

  /**
   * Gets the adjusted CB after applying any available banked surplus.
   */
  async getAdjustedComplianceBalance(
    shipId: string,
    year: number,
  ): Promise<{ cb: number; applied: number; cbAfter: number }> {
    const { cbGco2eq } = await this.getComplianceBalance(shipId, year);
    if (cbGco2eq >= 0) {
      return { cb: cbGco2eq, applied: 0, cbAfter: cbGco2eq };
    }
    const availableBank =
      await this.complianceRepo.findAvailableBankEntries(shipId);
    let totalApplied = 0;
    let remainingDeficit = cbGco2eq;
    for (const entry of availableBank) {
      if (remainingDeficit >= 0) break;
      const amountToApply = Math.min(
        entry.amountGco2eq,
        Math.abs(remainingDeficit),
      );
      await this.complianceRepo.applyBankEntry(entry.id);
      totalApplied += amountToApply;
      remainingDeficit += amountToApply;
    }
    return {
      cb: cbGco2eq,
      applied: totalApplied,
      cbAfter: remainingDeficit,
    };
  }

  /**
   * Applies available banked surplus to the current year's deficit.
   */
  async applyBankedSurplus(
    shipId: string,
    year: number,
  ): Promise<{ applied: number; newCb: number }> {
    const { applied, cbAfter } = await this.getAdjustedComplianceBalance(
      shipId,
      year,
    );
    return { applied: applied, newCb: cbAfter };
  }

  /**
   * Creates a new pool and performs allocation logic.
   */
  async createPool(
    year: number,
    members: PoolMemberInput[],
  ): Promise<PoolResult> {
    // --- 1. Validation ---
    const totalPoolBalance = members.reduce((sum, m) => sum + m.adjustedCb, 0);
    if (totalPoolBalance < 0) {
      throw new Error(
        `Pool is invalid. Total balance is ${totalPoolBalance.toFixed(2)}, which is less than 0.`,
      );
    }

    // --- 2. Allocation Logic ---
    let membersWithAllocation = members.map((m) => ({
      shipId: m.shipId,
      cbBefore: m.adjustedCb,
      cbAfter: m.adjustedCb,
    }));
    let givers = membersWithAllocation
      .filter((m) => m.cbAfter > 0)
      .sort((a, b) => b.cbAfter - a.cbAfter);
    let takers = membersWithAllocation
      .filter((m) => m.cbAfter < 0)
      .sort((a, b) => a.cbAfter - b.cbAfter);
    
    // --- 3. Greedy Allocation ---
    for (const taker of takers) {
      let deficitToCover = Math.abs(taker.cbAfter);
      for (const giver of givers) {
        if (deficitToCover <= 0) break;
        if (giver.cbAfter <= 0) continue;
        const transferAmount = Math.min(deficitToCover, giver.cbAfter);
        taker.cbAfter += transferAmount;
        giver.cbAfter -= transferAmount;
        deficitToCover -= transferAmount;
      }
    }

    // --- 4. Final Validation ---
    for (const member of membersWithAllocation) {
      const cbBefore = member.cbBefore;
      const cbAfter = member.cbAfter;
      if (cbBefore < 0 && cbAfter < cbBefore) {
        throw new Error(`Validation failed: Ship ${member.shipId} (deficit) exited worse off.`);
      }
      if (cbBefore > 0 && cbAfter < 0) {
        throw new Error(`Validation failed: Ship ${member.shipId} (surplus) exited negative.`);
      }
    }

    // --- 5. Save to DB (REVISED) ---
    const poolId = `pool_${year}_${Date.now()}`; // We'll let the DB generate the ID.
    const result: PoolResult = {
      poolId: '', // The DB will set this
      year,
      totalPoolBalance,
      members: membersWithAllocation,
    };

    // Call the repository to save the result!
    return this.complianceRepo.savePool(result);
  }
}