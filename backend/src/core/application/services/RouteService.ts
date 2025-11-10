import { Route, ComparisonResult } from '../../domain';
import { IRouteService } from '../../ports/inbound/services';
import { IRouteRepository } from '../../ports/outbound/repositories';

// --- CONSTANTS from the brief ---
const TARGET_INTENSITY_2025 = 89.3368; // 2% below 91.16

export class RouteService implements IRouteService {
  constructor(private routeRepo: IRouteRepository) {}

  async listAllRoutes(): Promise<Route[]> {
    return this.routeRepo.findAll();
  }

  async setRouteAsBaseline(routeId: string): Promise<Route> {
    // This logic ensures only one baseline is set
    return this.routeRepo.setAsBaseline(routeId);
  }

  async getComparison(year: number): Promise<{
    baseline: Route | null;
    comparisons: ComparisonResult[];
    targetIntensity: number;
  }> {
    const baseline = await this.routeRepo.findBaseline(year);
    if (!baseline) {
      return {
        baseline: null,
        comparisons: [],
        targetIntensity: TARGET_INTENSITY_2025,
      };
    }

    const comparisonRoutes = await this.routeRepo.findComparisonRoutes(year);

    const comparisons: ComparisonResult[] = comparisonRoutes.map((route) => {
      // Formula: percentDiff = ((comparison / baseline) − 1) × 100
      const percentDiff =
        ((route.ghgIntensity / baseline.ghgIntensity) - 1) * 100;

      // Compliant if at or below the target
      const isCompliant = route.ghgIntensity <= TARGET_INTENSITY_2025;

      return {
        route,
        baseline,
        targetIntensity: TARGET_INTENSITY_2025,
        percentDiff,
        isCompliant,
      };
    });

    return {
      baseline,
      comparisons,
      targetIntensity: TARGET_INTENSITY_2025,
    };
  }
}