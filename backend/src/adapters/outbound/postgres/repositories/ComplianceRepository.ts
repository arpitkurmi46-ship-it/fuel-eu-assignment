import { PrismaClient } from '@prisma/client';
import { IComplianceRepository } from '../../../../core/ports/outbound/repositories';
import { BankEntry, PoolResult } from '../../../../core/domain';

export class ComplianceRepository implements IComplianceRepository {
  constructor(private prisma: PrismaClient) {}

  // --- Banking Methods ---

  async createBankEntry(
    shipId: string,
    year: number,
    amountGco2eq: number,
  ): Promise<BankEntry> {
    return this.prisma.bankEntry.create({
      data: {
        shipId,
        year,
        amountGco2eq,
        isApplied: false,
      },
    });
  }

  async findAvailableBankEntries(shipId: string): Promise<BankEntry[]> {
    return this.prisma.bankEntry.findMany({
      where: {
        shipId,
        isApplied: false,
      },
    });
  }

  async applyBankEntry(entryId: string): Promise<BankEntry> {
    return this.prisma.bankEntry.update({
      where: { id: entryId },
      data: { isApplied: true },
    });
  }

  // --- Pooling Method ---

  async savePool(poolResult: PoolResult): Promise<PoolResult> {
    // We must use a transaction to create the pool and its members
    const newPool = await this.prisma.pool.create({
      data: {
        year: poolResult.year,
        // Create all members at the same time
        members: {
          create: poolResult.members.map((member) => ({
            shipId: member.shipId,
            cbBefore: member.cbBefore,
            cbAfter: member.cbAfter,
          })),
        },
      },
      include: {
        members: true, // Include the created members in the return
      },
    });

    // We must return the PoolResult shape, not the Prisma model
    return {
      poolId: newPool.id,
      year: newPool.year,
      totalPoolBalance: poolResult.totalPoolBalance, // This was calculated, not stored
      members: newPool.members.map((m) => ({
        shipId: m.shipId,
        cbBefore: m.cbBefore,
        cbAfter: m.cbAfter,
      })),
    };
  }
}