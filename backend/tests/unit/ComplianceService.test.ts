import { ComplianceService } from '../../src/core/application/services/ComplianceService';
import { IRouteRepository, IComplianceRepository } from '../../src/core/ports/outbound/repositories';
import { Route, BankEntry, PoolResult } from '../../src/core/domain';

// --- Mock Data ---
const mockRouteR004: Route = {
  id: 'abc-123',
  routeId: 'R004',
  vesselType: 'RoRo',
  fuelType: 'HFO',
  year: 2025,
  ghgIntensity: 89.2, // This is BELOW the 89.3368 target
  fuelConsumption: 4900,
  distance: 11800,
  totalEmissions: 4300,
  isBaseline: true,
};

const mockRouteR005: Route = {
  id: 'xyz-789',
  routeId: 'R005',
  vesselType: 'Container',
  fuelType: 'LNG',
  year: 2025,
  ghgIntensity: 90.5, // This is ABOVE the 89.3368 target
  fuelConsumption: 4950,
  distance: 11900,
  totalEmissions: 4400,
  isBaseline: false,
};

// --- Mock Repositories ---
// We create "fakes" of our database ports
const mockRouteRepo: jest.Mocked<IRouteRepository> = {
  findAll: jest.fn(),
  findById: jest.fn(),
  findByRouteId: jest.fn(),
  findBaseline: jest.fn(),
  setAsBaseline: jest.fn(),
  findComparisonRoutes: jest.fn(),
};

const mockComplianceRepo: jest.Mocked<IComplianceRepository> = {
  createBankEntry: jest.fn(),
  findAvailableBankEntries: jest.fn(),
  applyBankEntry: jest.fn(),
  savePool: jest.fn(),
};

// --- Test Suite ---
describe('ComplianceService', () => {
  let service: ComplianceService;

  // Reset mocks before each test
  beforeEach(() => {
    service = new ComplianceService(mockRouteRepo, mockComplianceRepo);
    jest.resetAllMocks();
  });

  // --- Test 1: getComplianceBalance (ComputeCB) ---
  describe('getComplianceBalance', () => {
    it('should calculate a POSITIVE balance (surplus) for a compliant ship', async () => {
      // (Target: 89.3368 - Actual: 89.2) * (4900 * 41000)
      // (0.1368) * (200,900,000) = 27,483,120
      mockRouteRepo.findByRouteId.mockResolvedValue(mockRouteR004);

      const result = await service.getComplianceBalance('R004', 2025);

      expect(result.cbGco2eq).toBeCloseTo(27483120);
      expect(result.shipId).toBe('R004');
    });

    it('should calculate a NEGATIVE balance (deficit) for a non-compliant ship', async () => {
      // (Target: 89.3368 - Actual: 90.5) * (4950 * 41000)
      // (-1.1632) * (202,950,000) = -236,081,040
      mockRouteRepo.findByRouteId.mockResolvedValue(mockRouteR005);

      const result = await service.getComplianceBalance('R005', 2025);

      expect(result.cbGco2eq).toBeCloseTo(-236071440.0000007);
      expect(result.shipId).toBe('R005');
    });
  });

  // --- Test 2: bankSurplus ---
  describe('bankSurplus', () => {
    it('should FAIL if the ship has a deficit', async () => {
      // Use R005 (deficit)
      mockRouteRepo.findByRouteId.mockResolvedValue(mockRouteR005);

      // Expect the service to throw an error
      await expect(service.bankSurplus('R005', 2025)).rejects.toThrow(
        'No surplus to bank',
      );
      // Ensure we never tried to save
      expect(mockComplianceRepo.createBankEntry).not.toHaveBeenCalled();
    });

    it('should SUCCEED if the ship has a surplus', async () => {
      // Use R004 (surplus)
      mockRouteRepo.findByRouteId.mockResolvedValue(mockRouteR004);
      // Mock the return value of the save operation
      const mockEntry: BankEntry = { id: 'bank-1', shipId: 'R004', year: 2025, amountGco2eq: 27483120, isApplied: false };
      mockComplianceRepo.createBankEntry.mockResolvedValue(mockEntry);

      const result = await service.bankSurplus('R004', 2025);

      // Ensure we called the save function with the correct amount
      expect(mockComplianceRepo.createBankEntry).toHaveBeenCalledWith(
        'R004',
        2025,
        expect.closeTo(27483120),
      );
      expect(result.amountGco2eq).toBeCloseTo(27483120);
    });
  });

  // --- Test 3: createPool ---
  describe('createPool', () => {
    it('should FAIL if the total pool balance is negative', async () => {
      const members = [
        { shipId: 'R004', adjustedCb: 100 }, // Surplus
        { shipId: 'R005', adjustedCb: -500 }, // Big Deficit
      ];

      await expect(service.createPool(2025, members)).rejects.toThrow(
        'Pool is invalid. Total balance is -400.00, which is less than 0.',
      );
      expect(mockComplianceRepo.savePool).not.toHaveBeenCalled();
    });

    it('should correctly allocate surplus and save the pool', async () => {
      const members = [
        { shipId: 'giver-1', adjustedCb: 500 },
        { shipId: 'giver-2', adjustedCb: 300 },
        { shipId: 'taker-1', adjustedCb: -600 },
        { shipId: 'taker-2', adjustedCb: -100 },
      ];
      // Total balance = 800 - 700 = +100 (Valid)

      // Mock the savePool implementation
      mockComplianceRepo.savePool.mockImplementation(async (poolResult: PoolResult) => {
        // Just return the input, but with a mock ID
        return { ...poolResult, poolId: 'pool-123' };
      });

      const result = await service.createPool(2025, members);

      // --- Check Allocations ---
      // Givers are sorted [500, 300]
      // Takers are sorted [-600, -100]
      // Taker 1 needs 600. Takes 500 from Giver 1 (G1=0), 100 from Giver 2 (G2=200). Taker 1 is now 0.
      // Taker 2 needs 100. Takes 100 from Giver 2 (G2=100). Taker 2 is now 0.
      // Final: G1=0, G2=100, T1=0, T2=0.
      expect(result.members).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ shipId: 'giver-1', cbBefore: 500, cbAfter: 0 }),
          expect.objectContaining({ shipId: 'giver-2', cbBefore: 300, cbAfter: 100 }),
          expect.objectContaining({ shipId: 'taker-1', cbBefore: -600, cbAfter: 0 }),
          expect.objectContaining({ shipId: 'taker-2', cbBefore: -100, cbAfter: 0 }),
        ]),
      );
      
      // Check that the save function was called
      expect(mockComplianceRepo.savePool).toHaveBeenCalled();
      expect(result.poolId).toBe('pool-123');
      expect(result.totalPoolBalance).toBe(100);
    });
  });
});