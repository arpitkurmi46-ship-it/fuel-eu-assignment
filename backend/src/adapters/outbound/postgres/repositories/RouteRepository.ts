import { PrismaClient, Route as PrismaRoute } from '@prisma/client';
import { IRouteRepository } from '../../../../core/ports/outbound/repositories';
import { Route } from '../../../../core/domain';

// In this simple case, our Domain 'Route' and Prisma 'Route' are identical.
// If they differed, we would have a mapper function here.
// const toDomainRoute = (prismaRoute: PrismaRoute): Route => ({ ...prismaRoute });
// const toPrismaRoute = (domainRoute: Route): PrismaRoute => ({ ...domainRoute });

export class RouteRepository implements IRouteRepository {
  // Use a shared Prisma Client instance
  constructor(private prisma: PrismaClient) {}

  async findAll(): Promise<Route[]> {
    return this.prisma.route.findMany();
  }

  async findById(id: string): Promise<Route | null> {
    return this.prisma.route.findUnique({ where: { id } });
  }

  async findByRouteId(routeId: string): Promise<Route | null> {
    return this.prisma.route.findUnique({ where: { routeId } });
  }

  async findBaseline(year: number): Promise<Route | null> {
    return this.prisma.route.findFirst({
      where: { year, isBaseline: true },
    });
  }

  async findComparisonRoutes(year: number): Promise<Route[]> {
    return this.prisma.route.findMany({
      where: { year, isBaseline: false },
    });
  }

  async setAsBaseline(routeId: string): Promise<Route> {
    const routeToSet = await this.findById(routeId);
    if (!routeToSet) {
      throw new Error(`Route with id ${routeId} not found.`);
    }

    // Use a transaction to ensure atomicity
    // 1. Un-set all other baselines for that year
    // 2. Set the new baseline
    const [, updatedRoute] = await this.prisma.$transaction([
      this.prisma.route.updateMany({
        where: {
          year: routeToSet.year,
          isBaseline: true,
        },
        data: { isBaseline: false },
      }),
      this.prisma.route.update({
        where: { id: routeId },
        data: { isBaseline: true },
      }),
    ]);

    return updatedRoute;
  }
}